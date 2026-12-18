import fs from "fs";
import path from "path";
import type {
  EmbeddingProvider,
  IndexedChunk,
  KnowledgeChunk,
  RAGChatMessage,
  RAGQueryResponse,
  SourceReference,
} from "@/types/rag";
import { buildKnowledgeChunks } from "./indexer";
import {
  cosineSimilarity,
  createEmbeddingProvider,
  LocalSemanticEmbeddingProvider,
} from "./embeddings";
import {
  createLLMProvider,
  LocalGroundedLLMProvider,
  SYSTEM_PROMPT,
} from "./llm";
import {
  cacheGet,
  cacheSet,
  getCacheStatus,
  hashCacheKey,
  normalizeQueryText,
} from "./cache";
import {
  createQdrantVectorStore,
  type VectorStoreStatus,
} from "./vector-store";

const ANSWER_CACHE_TTL_SECONDS = Number(
  process.env.RAG_ANSWER_CACHE_TTL || 21600
); // 6 hours
const QUERY_VEC_CACHE_TTL_SECONDS = Number(
  process.env.RAG_QUERY_VEC_CACHE_TTL || 86400
); // 24 hours
const INDEX_CACHE_TTL_SECONDS = 604800; // 7 days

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

const CONVERSATIONAL_SUGGESTIONS = [
  "What services does Calpine Tech provide?",
  "Tell me about Infrata and HR Tray",
  "How can I contact Calpine Tech?",
];

const NO_MATCH_ANSWER =
  "I don't have verified details on that right now. Feel free to ask about Calpine Tech's services, products, AI labs, or offices — or reach our team directly at hello@calpinetech.com or via our Contact page.";

function isRefusalResponse(text: string): boolean {
  const trimmed = text.trim();
  return (
    !trimmed ||
    /^NOT_AVAILABLE\b/i.test(trimmed) ||
    /not available in calpine tech'?s official published content|could not find verified information|don'?t have verified details/i.test(
      trimmed
    )
  );
}

function stripChatPrefix(text: string): { isChatOnly: boolean; cleanText: string } {
  const trimmed = text.trim();
  if (/^\[CHAT\]\s*/i.test(trimmed)) {
    return {
      isChatOnly: true,
      cleanText: trimmed.replace(/^\[CHAT\]\s*/i, "").trim(),
    };
  }
  return { isChatOnly: false, cleanText: trimmed };
}

function chunkToSuggestedQuestion(chunk: KnowledgeChunk): string {
  const cleanTitle = chunk.title
    .replace(/\s*\(Part\s+\d+\/\d+\)$/i, "")
    .replace(/^[A-Za-z\s]+Page:\s*/i, "")
    .trim();

  if (cleanTitle.endsWith("?")) return cleanTitle;
  if (
    /office|headquarters|contact|location|phone/i.test(
      `${chunk.id} ${cleanTitle}`
    )
  ) {
    return "What are Calpine Tech's phone numbers, offices, and contact details?";
  }
  if (/engagement|collaboration/i.test(`${chunk.id} ${cleanTitle}`)) {
    return "What engagement and collaboration models does Calpine Tech offer?";
  }
  const dashIdx = cleanTitle.indexOf(" — ");
  if (dashIdx > 0) {
    const entity = cleanTitle.slice(0, dashIdx).trim();
    return `Tell me about ${entity}`;
  }
  if (/^overview$/i.test(cleanTitle) || /page\s*·\s*hero/i.test(chunk.sourceLabel)) {
    const cleanSource = chunk.sourceLabel
      .replace(/\s*·\s*(Overview|Hero|About)$/i, "")
      .replace(/\bPage$/i, "")
      .trim();
    return cleanSource && !/^about$/i.test(cleanSource)
      ? `Tell me about Calpine Tech ${cleanSource}`
      : "Tell me about Calpine Tech";
  }
  return `Tell me about ${cleanTitle}`;
}

function findCandidateChunksForSuggestions(
  query: string,
  scored: Array<{ chunk: KnowledgeChunk; score: number }>,
  minSimilarity: number,
  isLocalEmbedding: boolean
): Array<{ chunk: KnowledgeChunk; score: number }> {
  const byId = new Map<string, { chunk: KnowledgeChunk; rank: number; score: number }>();
  const borderlineFloor = isLocalEmbedding
    ? Math.max(0.16, minSimilarity - 0.08)
    : Math.max(0.57, minSimilarity - 0.07);

  for (const item of scored) {
    if (item.score >= borderlineFloor) {
      byId.set(item.chunk.id, {
        chunk: item.chunk,
        rank: item.score,
        score: item.score,
      });
    }
  }

  const allChunks = buildKnowledgeChunks();
  for (const chunk of allChunks) {
    const boost = computeHybridBoost(query, chunk);
    if (boost >= 0.25) {
      const existing = byId.get(chunk.id);
      const rank = Math.max(existing?.rank ?? 0, boost + 0.35);
      byId.set(chunk.id, {
        chunk,
        rank,
        score: existing?.score ?? boost,
      });
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 4)
    .map(({ chunk, score }) => ({ chunk, score }));
}

async function resolveDidYouMeanForRefusal(
  prepared: PreparedRagContext
): Promise<{ message: string; suggestions: string[] } | null> {
  const candidateChunks = findCandidateChunksForSuggestions(
    prepared.cleanQuery,
    prepared.scored,
    prepared.minSimilarity,
    prepared.isLocalEmbedding
  );
  if (candidateChunks.length === 0) return null;

  if (prepared.llmProvider.generateSuggestions) {
    return await prepared.llmProvider.generateSuggestions({
      query: prepared.cleanQuery,
      candidateChunks,
    });
  }

  // Fallback for LocalGroundedLLMProvider (no LLM available)
  const uniqueQuestions: string[] = [];
  const seen = new Set<string>();
  const queryNorm = prepared.cleanQuery.toLowerCase().replace(/[^a-z0-9]/g, "");

  for (const { chunk, score } of candidateChunks) {
    if (score < 0.28 && score < prepared.minSimilarity - 0.025) continue;
    const suggestion = chunkToSuggestedQuestion(chunk);
    const key = suggestion.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (seen.has(key) || key === queryNorm) continue;
    seen.add(key);
    uniqueQuestions.push(suggestion);
    if (uniqueQuestions.length >= 3) break;
  }

  if (uniqueQuestions.length === 0) return null;
  return {
    message:
      "I could not find an exact verified answer for that in Calpine Tech's official content.\n\n**Did you mean one of these?** Click a topic below, or contact our team at hello@calpinetech.com.",
    suggestions: uniqueQuestions,
  };
}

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

interface CachedRagIndex {
  providerName: string;
  fingerprint: string;
  chunks: IndexedChunk[];
}

const DISK_CACHE_PATH = path.join(
  process.cwd(),
  ".next",
  "cache",
  "rag-index.json"
);

let cachedIndex: CachedRagIndex | null = null;
let inflightIndexPromise: Promise<CachedRagIndex> | null = null;
let syncedQdrantMarker: string | null = null;
let syncedQdrantCount = 0;
let inflightQdrantSync: Promise<number> | null = null;

function readDiskCache(
  providerName: string,
  fingerprint: string
): CachedRagIndex | null {
  try {
    if (!fs.existsSync(DISK_CACHE_PATH)) return null;
    const raw = fs.readFileSync(DISK_CACHE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<CachedRagIndex>;
    if (
      parsed.providerName === providerName &&
      parsed.fingerprint === fingerprint &&
      Array.isArray(parsed.chunks) &&
      parsed.chunks.length > 0 &&
      Array.isArray(parsed.chunks[0]?.embedding) &&
      parsed.chunks[0].embedding.length > 0
    ) {
      return parsed as CachedRagIndex;
    }
  } catch {
    // Ignore corrupt/stale disk cache
  }
  return null;
}

function writeDiskCache(index: CachedRagIndex): void {
  try {
    fs.mkdirSync(path.dirname(DISK_CACHE_PATH), { recursive: true });
    fs.writeFileSync(DISK_CACHE_PATH, JSON.stringify(index), "utf-8");
  } catch {
    // Read-only filesystems silently skip disk persistence
  }
}

function getContentFingerprint(): string {
  const dirs = [
    path.join(process.cwd(), "content"),
    path.join(process.cwd(), "content", "documents"),
  ];
  const entries: string[] = [];

  for (const dir of dirs) {
    try {
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir).sort()) {
        if (!/\.(json|md|txt)$/i.test(file)) continue;
        const stat = fs.statSync(path.join(dir, file));
        if (stat.isFile()) {
          entries.push(`${file}:${stat.size}:${Math.trunc(stat.mtimeMs)}`);
        }
      }
    } catch {
      // Ignore transient filesystem errors during fingerprinting
    }
  }

  return `v2|${entries.join("|")}`;
}

const QUERY_STOP_WORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "and", "or", "of", "to",
  "in", "on", "for", "with", "at", "by", "from", "as", "do", "does", "did",
  "can", "could", "what", "how", "who", "where", "when", "why", "your",
  "you", "we", "our", "about", "me", "tell", "give", "have", "has", "this",
  "that", "more", "please", "calpine", "want", "iwant", "all", "get", "know",
  "available", "outside", "exixt", "exist",
]);

const SHORT_DOMAIN_TERMS = new Set(["ai", "hr", "ui", "ux", "qa", "ml"]);

const BOOST_SYNONYMS: Record<string, string[]> = {
  number: ["phone", "contact", "email", "0484", "401"],
  numbers: ["phone", "contact", "email", "0484", "401"],
  mobile: ["phone", "contact"],
  telephone: ["phone", "contact"],
  call: ["phone", "contact"],
  reach: ["phone", "contact", "email"],
  address: ["headquarters", "office", "offices", "kochi", "bengaluru"],
  location: ["office", "offices", "headquarters", "address", "kochi", "bengaluru", "austin", "london"],
  locations: ["office", "offices", "headquarters", "address", "kochi", "bengaluru", "austin", "london"],
  office: ["location", "locations", "headquarters", "address"],
  offices: ["location", "locations", "headquarters", "address"],
  branches: ["office", "offices", "kochi", "bengaluru", "austin", "london"],
  pricing: ["engagement", "collaboration", "dedicated", "fixed"],
  price: ["engagement", "collaboration", "dedicated", "fixed"],
  cost: ["engagement", "collaboration", "dedicated", "fixed"],
  budget: ["engagement", "collaboration", "dedicated", "fixed"],
  clients: ["enterprise clients", "140+", "industries"],
  client: ["enterprise clients", "140+", "industries"],
  customers: ["enterprise clients", "140+", "industries"],
  hr: ["hr tray", "hrtray", "recruitment", "hiring"],
  hrtray: ["hr tray", "recruitment", "hiring"],
  flybuilds: ["infrata", "compliance"],
  infrata: ["flybuilds", "compliance"],
  luna: ["luna glance", "lunaglance"],
  lunaglance: ["luna glance"],
  pineglance: ["pine glance", "security", "vision"],
  engineering: ["architecture", "cloud", "devops", "software"],
};

function normalizeRetrievalTypos(text: string): string {
  return text
    .replace(/\benginering\b/gi, "engineering")
    .replace(/\bengeneering\b/gi, "engineering")
    .replace(/\biwant\b/gi, "i want")
    .replace(/\bwhare\b/gi, "where")
    .replace(/\bexixt\b/gi, "exist")
    .replace(/\blocatons?\b/gi, "location")
    .replace(/\bfly\s*builds?\b/gi, "flybuilds")
    .replace(/\bhr\s*tray\b/gi, "hr tray")
    .replace(/\bhrtray\b/gi, "hr tray")
    .replace(/\bpine\s*glance\b/gi, "pineglance")
    .replace(/\bluna\s*galance\b|\blunaglance\b|\blunagalance\b|\bluna\s+glance\b/gi, "luna glance");
}

function editDistanceBounded(a: string, b: string, maxDist: number): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;

  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[lb];
}

function isFuzzyTokenMatch(queryTerm: string, chunkTokens: string[]): boolean {
  if (queryTerm.length < 5) return false;
  const maxDist = queryTerm.length >= 8 ? 2 : 1;
  return chunkTokens.some((tok) => {
    if (tok.length < 4) return false;
    if (maxDist === 1 && queryTerm[0] !== tok[0]) return false;
    return editDistanceBounded(queryTerm, tok, maxDist) <= maxDist;
  });
}

function computeHybridBoost(query: string, chunk: KnowledgeChunk): number {
  const queryTerms = normalizeRetrievalTypos(query)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => (t.length >= 3 || SHORT_DOMAIN_TERMS.has(t)) && !QUERY_STOP_WORDS.has(t));

  if (queryTerms.length === 0) return 0;

  const titleLower = chunk.title.toLowerCase();
  const contentLower = chunk.content.toLowerCase();
  const compactTitle = titleLower.replace(/[^a-z0-9]/g, "");
  const compactContent = contentLower.replace(/[^a-z0-9]/g, "");

  const titleTokens = titleLower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 4);
  const contentTokens = Array.from(
    new Set([
      ...titleTokens,
      ...chunk.keywords.filter((k) => k.length >= 4),
    ])
  );
  // Also include joined adjacent chunk word pairs (e.g. "Luna glance" -> "lunaglance")
  const rawWords = contentLower.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  for (let i = 0; i + 1 < rawWords.length; i++) {
    const joined = `${rawWords[i]}${rawWords[i + 1]}`;
    if (joined.length >= 6) contentTokens.push(joined);
  }

  let titleHits = 0;
  let contentHits = 0;

  for (let i = 0; i < queryTerms.length; i++) {
    const term = queryTerms[i];
    const aliases = BOOST_SYNONYMS[term] ?? [];
    const candidates = [term, ...aliases];

    // Include adjacent joined query pair (e.g. "fly build" -> "flybuild")
    if (i + 1 < queryTerms.length) {
      const joinedPair = `${term}${queryTerms[i + 1]}`;
      if (joinedPair.length >= 5) candidates.push(joinedPair);
    }

    const titleMatched =
      candidates.some((cand) => {
        const candCompact = cand.replace(/[^a-z0-9]/g, "");
        return (
          titleLower.includes(cand) ||
          (candCompact.length >= 5 && compactTitle.includes(candCompact))
        );
      }) || isFuzzyTokenMatch(term, titleTokens);

    if (titleMatched) {
      titleHits += 1;
    }

    const contentMatched =
      candidates.some((cand) => {
        const candCompact = cand.replace(/[^a-z0-9]/g, "");
        return (
          contentLower.includes(cand) ||
          chunk.keywords.includes(cand) ||
          (candCompact.length >= 5 && compactContent.includes(candCompact))
        );
      }) || isFuzzyTokenMatch(term, contentTokens);

    if (contentMatched) {
      contentHits += 1;
    }
  }

  const titleRatio = titleHits / queryTerms.length;
  const contentRatio = contentHits / queryTerms.length;

  return titleRatio * 0.42 + contentRatio * 0.28;
}

function indexRedisKey(providerName: string, fingerprint: string): string {
  return `index:${hashCacheKey(`${providerName}|${fingerprint}`)}`;
}

async function buildAndCacheIndex(
  provider: EmbeddingProvider,
  fingerprint: string
): Promise<CachedRagIndex> {
  const rawChunks = buildKnowledgeChunks();
  const vectors = await provider.embed(
    rawChunks.map((c) => `${c.title}. ${c.content}`),
    { taskType: "RETRIEVAL_DOCUMENT" }
  );

  const indexed: IndexedChunk[] = rawChunks.map((chunk, i) => ({
    ...chunk,
    embedding: vectors[i] ?? [],
  }));

  const nextCache: CachedRagIndex = {
    providerName: provider.name,
    fingerprint,
    chunks: indexed,
  };
  cachedIndex = nextCache;
  writeDiskCache(nextCache);
  await cacheSet(
    indexRedisKey(provider.name, fingerprint),
    nextCache,
    INDEX_CACHE_TTL_SECONDS
  );
  return nextCache;
}

async function getMemoryIndexedChunks(
  embeddingProvider: EmbeddingProvider
): Promise<{ index: CachedRagIndex; fallbackUsed: boolean }> {
  const fingerprint = getContentFingerprint();
  if (
    cachedIndex &&
    cachedIndex.providerName === embeddingProvider.name &&
    cachedIndex.fingerprint === fingerprint
  ) {
    return { index: cachedIndex, fallbackUsed: false };
  }

  const redisIndexHit = await cacheGet<CachedRagIndex>(
    indexRedisKey(embeddingProvider.name, fingerprint),
    { l1TtlSeconds: INDEX_CACHE_TTL_SECONDS }
  );
  if (
    redisIndexHit &&
    redisIndexHit.value.providerName === embeddingProvider.name &&
    redisIndexHit.value.fingerprint === fingerprint &&
    Array.isArray(redisIndexHit.value.chunks) &&
    redisIndexHit.value.chunks.length > 0
  ) {
    cachedIndex = redisIndexHit.value;
    writeDiskCache(redisIndexHit.value);
    return { index: redisIndexHit.value, fallbackUsed: false };
  }

  const diskHit = readDiskCache(embeddingProvider.name, fingerprint);
  if (diskHit) {
    cachedIndex = diskHit;
    await cacheSet(
      indexRedisKey(embeddingProvider.name, fingerprint),
      diskHit,
      INDEX_CACHE_TTL_SECONDS
    );
    return { index: diskHit, fallbackUsed: false };
  }

  if (!inflightIndexPromise) {
    inflightIndexPromise = buildAndCacheIndex(
      embeddingProvider,
      fingerprint
    ).finally(() => {
      inflightIndexPromise = null;
    });
  }

  try {
    const built = await inflightIndexPromise;
    return { index: built, fallbackUsed: false };
  } catch (err) {
    if (embeddingProvider instanceof LocalSemanticEmbeddingProvider) {
      throw err;
    }
    console.warn(
      `[rag] Embedding provider "${embeddingProvider.name}" failed; falling back to local embeddings:`,
      err instanceof Error ? err.message : err
    );
    const localProvider = new LocalSemanticEmbeddingProvider();
    const localBuilt = await buildAndCacheIndex(localProvider, fingerprint);
    return { index: localBuilt, fallbackUsed: true };
  }
}

async function ensureQdrantSynced(
  embeddingProvider: EmbeddingProvider,
  fingerprint: string
): Promise<{
  syncedCount: number;
  activeEmbeddingProvider: EmbeddingProvider;
  fallbackUsed: boolean;
}> {
  const qdrant = createQdrantVectorStore();
  if (!qdrant) {
    throw new Error("Qdrant is not configured.");
  }

  const marker = `${embeddingProvider.name}|${fingerprint}`;
  const markerKey = `qsync:${hashCacheKey(marker)}`;
  if (syncedQdrantMarker === marker && syncedQdrantCount > 0) {
    return {
      syncedCount: syncedQdrantCount,
      activeEmbeddingProvider: embeddingProvider,
      fallbackUsed: false,
    };
  }

  const redisMarker = await cacheGet<{ count: number }>(markerKey);
  if (redisMarker && redisMarker.value.count > 0) {
    const st = await qdrant.getStatus();
    if (st.connected && (st.pointsCount ?? 0) > 0) {
      syncedQdrantMarker = marker;
      syncedQdrantCount = st.pointsCount ?? redisMarker.value.count;
      return {
        syncedCount: syncedQdrantCount,
        activeEmbeddingProvider: embeddingProvider,
        fallbackUsed: false,
      };
    }
  }

  if (!inflightQdrantSync) {
    const chunks = buildKnowledgeChunks();
    inflightQdrantSync = qdrant
      .syncChunks(chunks, embeddingProvider)
      .then(async ({ indexedCount }) => {
        syncedQdrantMarker = marker;
        syncedQdrantCount = indexedCount;
        await cacheSet(markerKey, { count: indexedCount }, INDEX_CACHE_TTL_SECONDS);
        return indexedCount;
      })
      .finally(() => {
        inflightQdrantSync = null;
      });
  }

  try {
    const syncedCount = await inflightQdrantSync;
    return {
      syncedCount,
      activeEmbeddingProvider: embeddingProvider,
      fallbackUsed: false,
    };
  } catch (err) {
    if (embeddingProvider instanceof LocalSemanticEmbeddingProvider) {
      throw err;
    }
    // If Gemini embeddings fail during sync, fall back to local embeddings in Qdrant
    console.warn(
      `[rag] Qdrant sync with "${embeddingProvider.name}" failed; falling back to local embeddings:`,
      err instanceof Error ? err.message : err
    );
    const localProvider = new LocalSemanticEmbeddingProvider();
    const chunks = buildKnowledgeChunks();
    const { indexedCount } = await qdrant.syncChunks(chunks, localProvider);
    const localMarker = `${localProvider.name}|${fingerprint}`;
    syncedQdrantMarker = localMarker;
    syncedQdrantCount = indexedCount;
    await cacheSet(
      `qsync:${hashCacheKey(localMarker)}`,
      { count: indexedCount },
      INDEX_CACHE_TTL_SECONDS
    );
    return {
      syncedCount: indexedCount,
      activeEmbeddingProvider: localProvider,
      fallbackUsed: true,
    };
  }
}

export async function getRagHealth() {
  const embeddingProvider = createEmbeddingProvider();
  const llm = createLLMProvider();
  const qdrant = createQdrantVectorStore();
  const fingerprint = getContentFingerprint();

  let indexedChunks = 0;
  let activeEmbeddingName = embeddingProvider.name;
  let fallbackUsed = false;
  let vectorStore: VectorStoreStatus = {
    backend: "memory",
    connected: true,
  };

  if (qdrant) {
    try {
      const synced = await ensureQdrantSynced(embeddingProvider, fingerprint);
      indexedChunks = synced.syncedCount;
      activeEmbeddingName = synced.activeEmbeddingProvider.name;
      fallbackUsed = synced.fallbackUsed;
      vectorStore = await qdrant.getStatus();
    } catch (err) {
      console.warn(
        "[rag] Qdrant unavailable in health check; falling back to memory store:",
        err instanceof Error ? err.message : err
      );
      const mem = await getMemoryIndexedChunks(embeddingProvider);
      indexedChunks = mem.index.chunks.length;
      activeEmbeddingName = mem.index.providerName;
      fallbackUsed = mem.fallbackUsed;
      vectorStore = { backend: "memory", connected: false };
    }
  } else {
    const mem = await getMemoryIndexedChunks(embeddingProvider);
    indexedChunks = mem.index.chunks.length;
    activeEmbeddingName = mem.index.providerName;
    fallbackUsed = mem.fallbackUsed;
  }

  const cache = await getCacheStatus();

  return {
    status: "ready",
    indexedChunks,
    embeddingProvider: activeEmbeddingName,
    llmProvider: llm.name,
    fallbackUsed,
    vectorStore,
    cache,
  };
}

export type RAGStreamEvent =
  | {
      type: "meta";
      sources: SourceReference[];
      grounded: boolean;
      followUpSuggestions: string[];
      provider: RAGQueryResponse["provider"];
    }
  | { type: "delta"; text: string }
  | {
      type: "done";
      response: RAGQueryResponse;
    };

interface PreparedRagContext {
  started: number;
  cleanQuery: string;
  history: RAGChatMessage[];
  relevant: Array<{ chunk: KnowledgeChunk; score: number }>;
  scored: Array<{ chunk: KnowledgeChunk; score: number }>;
  minSimilarity: number;
  isLocalEmbedding: boolean;
  answerCacheKey: string;
  fallbackUsed: boolean;
  embeddingProviderName: string;
  llmProvider: ReturnType<typeof createLLMProvider>;
  activeVectorStoreName: "qdrant" | "memory";
  askedHistory: string[];
}

async function prepareRagContext(
  query: string,
  topKOverride?: number,
  history: RAGChatMessage[] = []
): Promise<{ cached: RAGQueryResponse } | { prepared: PreparedRagContext }> {
  const started = Date.now();
  const cleanQuery = query.trim();
  const topK = topKOverride ?? Number(process.env.RAG_TOP_K || 4);

  let embeddingProvider = createEmbeddingProvider();
  const llmProvider = createLLMProvider();
  const qdrant = createQdrantVectorStore();
  const fingerprint = getContentFingerprint();
  const targetVectorStore = qdrant ? "qdrant" : "memory";

  const recentContextKey = history
    .slice(-4)
    .map((m) => `${m.role}:${normalizeQueryText(m.content)}`)
    .join("|");
  const promptVersion = hashCacheKey(SYSTEM_PROMPT);
  const engineVersion = "v10";
  const answerCacheKey = `ans:${hashCacheKey(
    `${engineVersion}|${fingerprint}|${promptVersion}|${targetVectorStore}|${embeddingProvider.name}|${llmProvider.name}|${topK}|${normalizeQueryText(cleanQuery)}|${recentContextKey}`
  )}`;

  const cachedAnswer = await cacheGet<RAGQueryResponse>(answerCacheKey, {
    l1TtlSeconds: ANSWER_CACHE_TTL_SECONDS,
  });
  if (cachedAnswer) {
    return {
      cached: {
        ...cachedAnswer.value,
        cacheHit: true,
        cacheLayer: cachedAnswer.layer,
        latencyMs: Date.now() - started,
      },
    };
  }

  let fallbackUsed = false;
  let activeVectorStoreName: "qdrant" | "memory" = qdrant ? "qdrant" : "memory";
  let memoryIndex: CachedRagIndex | null = null;

  if (qdrant) {
    try {
      const synced = await ensureQdrantSynced(embeddingProvider, fingerprint);
      embeddingProvider = synced.activeEmbeddingProvider;
      fallbackUsed = synced.fallbackUsed;
    } catch (err) {
      console.warn(
        "[rag] Qdrant unavailable; falling back to memory vector store:",
        err instanceof Error ? err.message : err
      );
      activeVectorStoreName = "memory";
      const mem = await getMemoryIndexedChunks(embeddingProvider);
      memoryIndex = mem.index;
      if (mem.fallbackUsed) {
        embeddingProvider = new LocalSemanticEmbeddingProvider();
        fallbackUsed = true;
      }
    }
  } else {
    const mem = await getMemoryIndexedChunks(embeddingProvider);
    memoryIndex = mem.index;
    if (mem.fallbackUsed) {
      embeddingProvider = new LocalSemanticEmbeddingProvider();
      fallbackUsed = true;
    }
  }

  const previousUserTurn = [...history]
    .reverse()
    .find((m) => m.role === "user")?.content;
  const previousAssistantTurn = [...history]
    .reverse()
    .find((m) => m.role === "assistant")?.content;
  const wordCount = cleanQuery.split(/\s+/).filter(Boolean).length;
  const isFollowUp =
    Boolean(previousUserTurn) &&
    wordCount <= 10 &&
    (/\b(more|that|it|them|this|those|these|its|they|their|details|what about|first|second|third|fourth|one|ones|elaborate)\b/i.test(
      cleanQuery
    ) ||
      (wordCount <= 2 && /^(how|why|explain|also)\??$/i.test(cleanQuery)));
  const retrievalBase = normalizeRetrievalTypos(cleanQuery);
  const retrievalQuery = isFollowUp
    ? `${retrievalBase} ${previousUserTurn} ${(previousAssistantTurn ?? "").slice(0, 180)}`.trim()
    : retrievalBase;

  const qvecCacheKey = `qvec:${hashCacheKey(
    `${embeddingProvider.name}|${normalizeQueryText(retrievalQuery)}`
  )}`;
  const cachedQvec = await cacheGet<number[]>(qvecCacheKey, {
    l1TtlSeconds: QUERY_VEC_CACHE_TTL_SECONDS,
  });

  let queryVector: number[];
  if (cachedQvec && cachedQvec.value.length > 0) {
    queryVector = cachedQvec.value;
  } else {
    try {
      [queryVector] = await embeddingProvider.embed([retrievalQuery], {
        taskType: "RETRIEVAL_QUERY",
      });
      if (queryVector && queryVector.length > 0) {
        await cacheSet(qvecCacheKey, queryVector, QUERY_VEC_CACHE_TTL_SECONDS);
      }
    } catch (err) {
      if (embeddingProvider instanceof LocalSemanticEmbeddingProvider) {
        throw err;
      }
      console.warn(
        `[rag] Query embedding via "${embeddingProvider.name}" failed; falling back to local:`,
        err instanceof Error ? err.message : err
      );
      fallbackUsed = true;
      activeVectorStoreName = "memory";
      const localProvider = new LocalSemanticEmbeddingProvider();
      embeddingProvider = localProvider;
      memoryIndex = await buildAndCacheIndex(localProvider, fingerprint);
      [queryVector] = await localProvider.embed([retrievalQuery], {
        taskType: "RETRIEVAL_QUERY",
      });
    }
  }

  const isLocalEmbedding =
    embeddingProvider instanceof LocalSemanticEmbeddingProvider;
  const defaultMinSimilarity = isLocalEmbedding ? 0.24 : 0.64;
  const minSimilarity = process.env.RAG_MIN_SIMILARITY
    ? Number(process.env.RAG_MIN_SIMILARITY)
    : defaultMinSimilarity;

  let scored: Array<{ chunk: KnowledgeChunk; score: number }> = [];

  if (activeVectorStoreName === "qdrant" && qdrant) {
    try {
      const candidateLimit = Math.max(topK * 5, 20);
      const hits = await qdrant.search(queryVector, candidateLimit);
      scored = hits
        .map(({ chunk, vectorScore }) => ({
          chunk,
          score: Math.min(1, vectorScore + computeHybridBoost(retrievalQuery, chunk)),
        }))
        .sort((a, b) => b.score - a.score);
    } catch (err) {
      console.warn(
        "[rag] Qdrant search failed; falling back to memory vector store:",
        err instanceof Error ? err.message : err
      );
      activeVectorStoreName = "memory";
      const mem = await getMemoryIndexedChunks(embeddingProvider);
      memoryIndex = mem.index;
    }
  }

  if (activeVectorStoreName === "memory") {
    const idx =
      memoryIndex ?? (await getMemoryIndexedChunks(embeddingProvider)).index;
    scored = idx.chunks
      .map((chunk) => {
        const vectorScore = cosineSimilarity(queryVector, chunk.embedding);
        const hybridBoost = computeHybridBoost(retrievalQuery, chunk);
        return {
          chunk,
          score: Math.min(1, vectorScore + hybridBoost),
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  const relevant = scored
    .filter((item) => item.score >= minSimilarity)
    .slice(0, topK);

  const askedHistory = [
    ...history.filter((m) => m.role === "user").map((m) => m.content),
    cleanQuery,
  ];

  return {
    prepared: {
      started,
      cleanQuery,
      history,
      relevant,
      scored,
      minSimilarity,
      isLocalEmbedding,
      answerCacheKey,
      fallbackUsed,
      embeddingProviderName: embeddingProvider.name,
      llmProvider,
      activeVectorStoreName,
      askedHistory,
    },
  };
}

function buildFinalResponse(
  prepared: PreparedRagContext,
  rawAnswer: string,
  activeLlmName: string,
  fallbackUsed: boolean,
  didYouMeanOverride?: { message: string; suggestions: string[] } | null
): RAGQueryResponse {
  const refused = isRefusalResponse(rawAnswer);
  const { isChatOnly, cleanText } = stripChatPrefix(rawAnswer);
  const hasRagSources = !refused && !isChatOnly && prepared.relevant.length > 0;
  const didYouMean =
    refused && didYouMeanOverride && didYouMeanOverride.suggestions.length > 0
      ? didYouMeanOverride.suggestions
      : undefined;

  const sources: SourceReference[] = hasRagSources
    ? prepared.relevant.map(({ chunk, score }) => ({
        id: chunk.id,
        title: chunk.title,
        sourceLabel: chunk.sourceLabel,
        sourceUrl: chunk.sourceUrl,
        excerpt:
          chunk.content.length > 160
            ? `${chunk.content.slice(0, 157)}...`
            : chunk.content,
        score: Number(score.toFixed(3)),
      }))
    : [];

  const topCategory = hasRagSources
    ? (prepared.relevant[0]?.chunk.category ?? "Company")
    : "Company";

  const followUpSuggestions = refused
    ? buildFollowUpSuggestions("Company", prepared.askedHistory)
    : isChatOnly || prepared.relevant.length === 0
      ? CONVERSATIONAL_SUGGESTIONS
      : buildFollowUpSuggestions(topCategory, prepared.askedHistory);

  const answerText = refused
    ? didYouMeanOverride && didYouMean
      ? didYouMeanOverride.message
      : NO_MATCH_ANSWER
    : cleanText;

  return {
    answer: answerText,
    sources,
    grounded: !refused,
    fallbackUsed,
    cacheHit: false,
    cacheLayer: "miss",
    followUpSuggestions,
    didYouMean,
    provider: {
      llm: activeLlmName,
      embedding: prepared.embeddingProviderName,
      vectorStore: prepared.activeVectorStoreName,
    },
    latencyMs: Date.now() - prepared.started,
  };
}

export async function runRagQuery(
  query: string,
  topKOverride?: number,
  history: RAGChatMessage[] = []
): Promise<RAGQueryResponse> {
  const prep = await prepareRagContext(query, topKOverride, history);
  if ("cached" in prep) {
    return prep.cached;
  }

  const { prepared } = prep;
  let fallbackUsed = prepared.fallbackUsed;
  let activeLlmName = prepared.llmProvider.name;
  let rawAnswer = "";

  try {
    rawAnswer = await prepared.llmProvider.generateAnswer({
      query: prepared.cleanQuery,
      contextChunks: prepared.relevant,
      history: prepared.history,
    });
    if (!rawAnswer) {
      throw new Error("LLM returned an empty response.");
    }
  } catch (err) {
    if (prepared.llmProvider instanceof LocalGroundedLLMProvider) {
      throw err;
    }
    console.warn(
      `[rag] LLM provider "${prepared.llmProvider.name}" failed; falling back to local synthesizer:`,
      err instanceof Error ? err.message : err
    );
    fallbackUsed = true;
    const localLlm = new LocalGroundedLLMProvider();
    activeLlmName = localLlm.name;
    rawAnswer = await localLlm.generateAnswer({
      query: prepared.cleanQuery,
      contextChunks: prepared.relevant,
    });
  }

  const didYouMeanResult = isRefusalResponse(rawAnswer)
    ? await resolveDidYouMeanForRefusal(prepared)
    : null;

  const finalResponse = buildFinalResponse(
    prepared,
    rawAnswer,
    activeLlmName,
    fallbackUsed,
    didYouMeanResult
  );

  if (!fallbackUsed && (finalResponse.grounded || prepared.history.length === 0)) {
    await cacheSet(
      prepared.answerCacheKey,
      finalResponse,
      ANSWER_CACHE_TTL_SECONDS
    );
  }

  return finalResponse;
}

export async function streamRagQuery(
  query: string,
  topKOverride: number | undefined,
  history: RAGChatMessage[],
  onEvent: (event: RAGStreamEvent) => void
): Promise<void> {
  const prep = await prepareRagContext(query, topKOverride, history);
  if ("cached" in prep) {
    const cached = prep.cached;
    onEvent({
      type: "meta",
      sources: cached.sources,
      grounded: cached.grounded,
      followUpSuggestions: cached.followUpSuggestions ?? [],
      provider: cached.provider,
    });
    onEvent({ type: "delta", text: cached.answer });
    onEvent({ type: "done", response: cached });
    return;
  }

  const { prepared } = prep;
  if (!prepared.llmProvider.streamAnswer) {
    const res = await runRagQuery(query, topKOverride, history);
    onEvent({
      type: "meta",
      sources: res.sources,
      grounded: res.grounded,
      followUpSuggestions: res.followUpSuggestions ?? [],
      provider: res.provider,
    });
    onEvent({ type: "delta", text: res.answer });
    onEvent({ type: "done", response: res });
    return;
  }

  let fallbackUsed = prepared.fallbackUsed;
  let activeLlmName = prepared.llmProvider.name;
  let prefixBuffer = "";
  let headerResolved = false;
  let isRefusedStream = false;

  const emitMetaForPrefix = (text: string): string => {
    headerResolved = true;
    const { isChatOnly, cleanText } = stripChatPrefix(text);
    const metaResp = buildFinalResponse(
      prepared,
      text,
      activeLlmName,
      fallbackUsed
    );
    onEvent({
      type: "meta",
      sources: isChatOnly ? [] : metaResp.sources,
      grounded: true,
      followUpSuggestions: metaResp.followUpSuggestions ?? [],
      provider: metaResp.provider,
    });
    return cleanText;
  };

  let rawAnswer = "";
  try {
    rawAnswer = await prepared.llmProvider.streamAnswer({
      query: prepared.cleanQuery,
      contextChunks: prepared.relevant,
      history: prepared.history,
      onChunk: (delta) => {
        if (isRefusedStream) return;
        if (!headerResolved) {
          prefixBuffer += delta;
          const trimmed = prefixBuffer.trimStart();

          // Wait briefly if prefix could still turn out to be NOT_AVAILABLE or [CHAT]
          const couldBeNotAvail =
            "NOT_AVAILABLE".startsWith(trimmed.toUpperCase()) ||
            trimmed.toUpperCase().startsWith("NOT_AVAILABLE");
          const couldBeChatTag =
            "[CHAT]".startsWith(trimmed.toUpperCase()) ||
            trimmed.toUpperCase().startsWith("[CHAT]");

          if (trimmed.toUpperCase().startsWith("NOT_AVAILABLE")) {
            isRefusedStream = true;
            return;
          }
          if (trimmed.toUpperCase().startsWith("[CHAT]")) {
            if (trimmed.length > 6 || !prefixBuffer.endsWith("]")) {
              const firstBody = emitMetaForPrefix(prefixBuffer);
              if (firstBody) onEvent({ type: "delta", text: firstBody });
            }
            return;
          }
          if (!couldBeNotAvail && !couldBeChatTag && trimmed.length >= 4) {
            const firstBody = emitMetaForPrefix(prefixBuffer);
            if (firstBody) onEvent({ type: "delta", text: firstBody });
          }
        } else {
          onEvent({ type: "delta", text: delta });
        }
      },
    });
  } catch (err) {
    if (prepared.llmProvider instanceof LocalGroundedLLMProvider) {
      throw err;
    }
    console.warn(
      `[rag] Stream provider "${prepared.llmProvider.name}" failed; falling back to local synthesizer:`,
      err instanceof Error ? err.message : err
    );
    fallbackUsed = true;
    const localLlm = new LocalGroundedLLMProvider();
    activeLlmName = localLlm.name;
    rawAnswer = await localLlm.generateAnswer({
      query: prepared.cleanQuery,
      contextChunks: prepared.relevant,
    });
  }

  const didYouMeanResult = isRefusalResponse(rawAnswer)
    ? await resolveDidYouMeanForRefusal(prepared)
    : null;

  const finalResponse = buildFinalResponse(
    prepared,
    rawAnswer,
    activeLlmName,
    fallbackUsed,
    didYouMeanResult
  );

  // If stream ended before header resolved (e.g. NOT_AVAILABLE or very short reply or fallback)
  if (!headerResolved) {
    onEvent({
      type: "meta",
      sources: finalResponse.sources,
      grounded: finalResponse.grounded,
      followUpSuggestions: finalResponse.followUpSuggestions ?? [],
      provider: finalResponse.provider,
    });
    if (finalResponse.answer) {
      onEvent({ type: "delta", text: finalResponse.answer });
    }
  }

  if (!fallbackUsed && (finalResponse.grounded || prepared.history.length === 0)) {
    await cacheSet(
      prepared.answerCacheKey,
      finalResponse,
      ANSWER_CACHE_TTL_SECONDS
    );
  }

  onEvent({ type: "done", response: finalResponse });
}
