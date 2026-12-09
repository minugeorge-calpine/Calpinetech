import type { EmbeddingProvider } from "@/types/rag";

const DIMENSIONS = 1024;

const SYNONYM_MAP: Record<string, string[]> = {
  contact: ["email", "phone", "office", "reach", "address", "call", "location"],
  reach: ["contact", "email", "phone", "office"],
  location: ["office", "kochi", "bengaluru", "austin", "london", "address"],
  services: ["capabilities", "offerings", "solutions", "practices", "provide"],
  capabilities: ["services", "offerings", "stack", "expertise", "provide"],
  security: ["iso", "soc", "compliance", "privacy", "gdpr", "hipaa", "nda"],
  ai: ["rag", "llm", "machine", "learning", "vector", "mlops", "data"],
  cloud: ["aws", "azure", "gcp", "kubernetes", "devops", "terraform"],
  support: ["sla", "sre", "maintenance", "uptime", "24/7"],
  pricing: ["engagement", "fixed", "dedicated", "pod", "proposal", "budget"],
};

const STOP_WORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "and", "or", "of", "to",
  "in", "on", "for", "with", "at", "by", "from", "as", "do", "does", "did",
  "can", "could", "what", "how", "who", "where", "when", "why", "your",
  "you", "we", "our", "company", "about", "me", "tell", "give", "have",
]);

function hashToken(token: string, seed = 31): number {
  let hash = 2166136261 ^ seed;
  for (let i = 0; i < token.length; i++) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % DIMENSIONS;
}

function normalizeVector(vec: number[]): number[] {
  let norm = 0;
  for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm);
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}

/**
 * Zero-dependency semantic embedding provider using hashed word unigrams,
 * character trigrams, and corporate domain synonym expansion.
 * Works locally without API keys; replace with OpenAI or Gemini via env vars.
 */
export class LocalSemanticEmbeddingProvider implements EmbeddingProvider {
  readonly name = "local-semantic-256d";

  async embed(texts: string[]): Promise<number[][]> {
    return texts.map((text) => {
      const vec = new Array<number>(DIMENSIONS).fill(0);
      const tokens = text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

      for (let i = 0; i < tokens.length; i++) {
        const tok = tokens[i];
        // Unigram
        vec[hashToken(tok, 17)] += 3.0;
        vec[hashToken(tok, 53)] += 1.5;

        // Character trigrams for morphological tolerance (e.g. service/services)
        if (tok.length >= 4) {
          for (let j = 0; j <= tok.length - 3; j++) {
            const tri = tok.slice(j, j + 3);
            vec[hashToken(`tri:${tri}`, 97)] += 0.22;
          }
        }

        // Bigram
        if (i + 1 < tokens.length) {
          vec[hashToken(`${tok}_${tokens[i + 1]}`, 131)] += 2.0;
        }

        // Domain synonym expansion
        const synonyms = SYNONYM_MAP[tok];
        if (synonyms) {
          for (const syn of synonyms) {
            vec[hashToken(syn, 17)] += 1.2;
          }
        }
      }

      return normalizeVector(vec);
    });
  }
}

export class OpenAIEmbeddingProvider implements EmbeddingProvider {
  readonly name: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "text-embedding-3-small") {
    this.apiKey = apiKey;
    this.model = model;
    this.name = `openai:${model}`;
  }

  async embed(texts: string[]): Promise<number[][]> {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        input: texts,
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI Embeddings error (${res.status})`);
    }
    const json = (await res.json()) as {
      data: Array<{ embedding: number[]; index: number }>;
    };
    return json.data
      .sort((a, b) => a.index - b.index)
      .map((item) => item.embedding);
  }
}

export class GeminiEmbeddingProvider implements EmbeddingProvider {
  readonly name: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "text-embedding-004") {
    this.apiKey = apiKey;
    this.model = model;
    this.name = `gemini:${model}`;
  }

  async embed(texts: string[]): Promise<number[][]> {
    const results: number[][] = [];
    for (const text of texts) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:embedContent?key=${this.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: `models/${this.model}`,
            content: { parts: [{ text }] },
          }),
        }
      );
      if (!res.ok) {
        throw new Error(`Gemini Embeddings error (${res.status})`);
      }
      const json = (await res.json()) as { embedding: { values: number[] } };
      results.push(json.embedding.values);
    }
    return results;
  }
}

export function createEmbeddingProvider(): EmbeddingProvider {
  const provider = (process.env.RAG_EMBEDDING_PROVIDER ?? "local").toLowerCase();
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    return new OpenAIEmbeddingProvider(
      process.env.OPENAI_API_KEY,
      process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small"
    );
  }
  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    return new GeminiEmbeddingProvider(
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_EMBEDDING_MODEL || "text-embedding-004"
    );
  }
  return new LocalSemanticEmbeddingProvider();
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
