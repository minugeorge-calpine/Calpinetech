import type {
  IndexedChunk,
  RAGChatMessage,
  RAGQueryResponse,
  SourceReference,
} from "@/types/rag";
import { buildKnowledgeChunks } from "./indexer";
import { cosineSimilarity, createEmbeddingProvider } from "./embeddings";
import { createLLMProvider } from "./llm";

const FOLLOW_UP_MAP: Record<string, string[]> = {
  Services: [
    "What products has Calpine Tech built?",
    "What technology stack do you specialize in?",
    "How can I discuss a project with your team?",
  ],
  Products: [
    "What core consulting services do you provide?",
    "What security and compliance standards do you follow?",
    "How can I schedule a consultation?",
  ],
  Capabilities: [
    "Tell me about Infrate and other built products",
    "What engagement models do you offer?",
    "Where are your global offices located?",
  ],
  Security: [
    "How do you prevent AI hallucinations in enterprise RAG?",
    "Who owns the intellectual property and source code?",
    "How can I contact Calpine Tech?",
  ],
  Contact: [
    "What services does Calpine Tech provide?",
    "How fast can a dedicated engineering pod onboard?",
    "Do you offer 24/7 SRE and post-launch support?",
  ],
  Company: [
    "What are your core offerings?",
    "What technology expertise do you have?",
    "Where are your offices located?",
  ],
};

function buildFollowUpSuggestions(
  topCategory: string,
  askedQueries: string[]
): string[] {
  const normalizedAsked = askedQueries.map((q) => q.toLowerCase());
  const candidates =
    FOLLOW_UP_MAP[topCategory] ?? [
      "What services does Calpine Tech provide?",
      "What products have you built?",
      "How can I contact the company?",
    ];

  return candidates
    .filter(
      (c) => !normalizedAsked.some((a) => a.includes(c.toLowerCase().slice(0, 18)))
    )
    .slice(0, 3);
}

let cachedIndex: {
  providerName: string;
  chunks: IndexedChunk[];
} | null = null;

const QUERY_STOP_WORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "and", "or", "of", "to",
  "in", "on", "for", "with", "at", "by", "from", "as", "do", "does", "did",
  "can", "could", "what", "how", "who", "where", "when", "why", "your",
  "you", "we", "our", "about", "me", "tell", "give", "have", "has", "this",
  "that", "more", "please",
]);

function computeHybridBoost(query: string, chunk: IndexedChunk): number {
  const queryTerms = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !QUERY_STOP_WORDS.has(t));

  if (queryTerms.length === 0) return 0;

  const titleLower = chunk.title.toLowerCase();
  const contentLower = chunk.content.toLowerCase();

  let titleHits = 0;
  let contentHits = 0;

  for (const term of queryTerms) {
    if (titleLower.includes(term)) titleHits += 1;
    if (contentLower.includes(term) || chunk.keywords.includes(term)) {
      contentHits += 1;
    }
  }

  const titleRatio = titleHits / queryTerms.length;
  const contentRatio = contentHits / queryTerms.length;

  return titleRatio * 0.42 + contentRatio * 0.28;
}

async function getIndexedChunks(): Promise<{
  providerName: string;
  chunks: IndexedChunk[];
}> {
  const embeddingProvider = createEmbeddingProvider();
  const isProd = process.env.NODE_ENV === "production";
  if (
    isProd &&
    cachedIndex &&
    cachedIndex.providerName === embeddingProvider.name
  ) {
    return cachedIndex;
  }

  const rawChunks = buildKnowledgeChunks();
  const vectors = await embeddingProvider.embed(
    rawChunks.map((c) => `${c.title}. ${c.content}`)
  );

  const indexed: IndexedChunk[] = rawChunks.map((chunk, i) => ({
    ...chunk,
    embedding: vectors[i] ?? [],
  }));

  cachedIndex = {
    providerName: embeddingProvider.name,
    chunks: indexed,
  };
  return cachedIndex;
}

export async function getRagHealth() {
  const index = await getIndexedChunks();
  const llm = createLLMProvider();
  return {
    status: "ready",
    indexedChunks: index.chunks.length,
    embeddingProvider: index.providerName,
    llmProvider: llm.name,
  };
}

export async function runRagQuery(
  query: string,
  topKOverride?: number,
  history: RAGChatMessage[] = []
): Promise<RAGQueryResponse> {
  const started = Date.now();
  const cleanQuery = query.trim();
  const topK = topKOverride ?? Number(process.env.RAG_TOP_K || 4);
  const minSimilarity = Number(process.env.RAG_MIN_SIMILARITY || 0.24);

  const embeddingProvider = createEmbeddingProvider();
  const llmProvider = createLLMProvider();
  const index = await getIndexedChunks();

  // For short follow-up prompts (e.g. "tell me more", "what about security?"),
  // lightly blend the previous user question to preserve conversational context.
  const previousUserTurn = [...history]
    .reverse()
    .find((m) => m.role === "user")?.content;
  const isShortFollowUp =
    Boolean(previousUserTurn) &&
    cleanQuery.split(/\s+/).length <= 5 &&
    /\b(more|that|it|them|this|details|also|how|why|what about)\b/i.test(
      cleanQuery
    );
  const retrievalQuery = isShortFollowUp
    ? `${cleanQuery} ${previousUserTurn}`
    : cleanQuery;

  const [queryVector] = await embeddingProvider.embed([retrievalQuery]);

  const scored = index.chunks
    .map((chunk) => {
      const vectorScore = cosineSimilarity(queryVector, chunk.embedding);
      const hybridBoost = computeHybridBoost(cleanQuery, chunk);
      return {
        chunk,
        score: Math.min(1, vectorScore + hybridBoost),
      };
    })
    .sort((a, b) => b.score - a.score);

  const relevant = scored
    .filter((item) => item.score >= minSimilarity)
    .slice(0, topK);

  const askedHistory = [
    ...history.filter((m) => m.role === "user").map((m) => m.content),
    cleanQuery,
  ];

  if (relevant.length === 0) {
    return {
      answer:
        "I could not find verified information about that in Calpine Tech's official website content or approved corporate documents. To avoid guessing, please contact our team directly at hello@calpinetech.com or use our Contact page.",
      sources: [],
      grounded: false,
      followUpSuggestions: buildFollowUpSuggestions("Company", askedHistory),
      provider: {
        llm: llmProvider.name,
        embedding: embeddingProvider.name,
      },
      latencyMs: Date.now() - started,
    };
  }

  const answer = await llmProvider.generateAnswer({
    query: cleanQuery,
    contextChunks: relevant,
    history,
  });

  const sources: SourceReference[] = relevant.map(({ chunk, score }) => ({
    id: chunk.id,
    title: chunk.title,
    sourceLabel: chunk.sourceLabel,
    sourceUrl: chunk.sourceUrl,
    excerpt:
      chunk.content.length > 160
        ? `${chunk.content.slice(0, 157)}...`
        : chunk.content,
    score: Number(score.toFixed(3)),
  }));

  const topCategory = relevant[0]?.chunk.category ?? "Company";

  return {
    answer,
    sources,
    grounded: true,
    followUpSuggestions: buildFollowUpSuggestions(topCategory, askedHistory),
    provider: {
      llm: llmProvider.name,
      embedding: embeddingProvider.name,
    },
    latencyMs: Date.now() - started,
  };
}
