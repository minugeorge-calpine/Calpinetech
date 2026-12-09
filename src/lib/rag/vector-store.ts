import crypto from "crypto";
import type { EmbeddingProvider, KnowledgeChunk } from "@/types/rag";

export interface VectorSearchHit {
  chunk: KnowledgeChunk;
  vectorScore: number;
}

export interface VectorStoreStatus {
  backend: "qdrant" | "memory";
  connected: boolean;
  collection?: string;
  pointsCount?: number;
}

export function chunkIdToUuid(chunkId: string): string {
  const hex = crypto.createHash("sha256").update(chunkId).digest("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function computeChunkHash(
  chunk: KnowledgeChunk,
  providerName: string
): string {
  return crypto
    .createHash("sha256")
    .update(
      `${providerName}|${chunk.id}|${chunk.title}|${chunk.content}|${chunk.sourceLabel}|${chunk.sourceUrl}|${chunk.category}`
    )
    .digest("hex")
    .slice(0, 24);
}

interface QdrantCollectionInfo {
  result?: {
    points_count?: number;
    config?: {
      params?: {
        vectors?: { size?: number } | Record<string, { size?: number }>;
      };
    };
  };
}

interface QdrantScrollPoint {
  id: string;
  payload?: {
    id?: string;
    chunkHash?: string;
  };
}

interface QdrantSearchHit {
  id: string;
  score: number;
  payload?: KnowledgeChunk & { chunkHash?: string };
}

export class QdrantVectorStore {
  readonly name = "qdrant";
  private readonly baseUrl: string;
  private readonly collection: string;
  private readonly apiKey?: string;

  constructor(url: string, collection: string, apiKey?: string) {
    this.baseUrl = url.replace(/\/+$/, "");
    this.collection = collection;
    this.apiKey = apiKey?.trim() || undefined;
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.apiKey) {
      h["api-key"] = this.apiKey;
    }
    return h;
  }

  private async request<T>(
    endpoint: string,
    init: RequestInit = {},
    timeoutMs = 5000
  ): Promise<{ ok: boolean; status: number; data: T | null; raw: string }> {
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      ...init,
      headers: {
        ...this.headers(),
        ...(init.headers as Record<string, string> | undefined),
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const raw = await res.text().catch(() => "");
    let data: T | null = null;
    if (raw) {
      try {
        data = JSON.parse(raw) as T;
      } catch {
        data = null;
      }
    }
    return { ok: res.ok, status: res.status, data, raw };
  }

  async getStatus(): Promise<VectorStoreStatus> {
    try {
      const col = await this.request<QdrantCollectionInfo>(
        `/collections/${this.collection}`,
        { method: "GET" },
        2000
      );
      if (col.ok) {
        return {
          backend: "qdrant",
          connected: true,
          collection: this.collection,
          pointsCount: col.data?.result?.points_count ?? 0,
        };
      }
      if (col.status === 404) {
        const ready = await this.request<unknown>("/readyz", { method: "GET" }, 1500);
        return {
          backend: "qdrant",
          connected: ready.ok,
          collection: this.collection,
          pointsCount: 0,
        };
      }
      return {
        backend: "qdrant",
        connected: false,
        collection: this.collection,
      };
    } catch {
      return {
        backend: "qdrant",
        connected: false,
        collection: this.collection,
      };
    }
  }

  private async getCollectionVectorSize(): Promise<number | null> {
    const res = await this.request<QdrantCollectionInfo>(
      `/collections/${this.collection}`,
      { method: "GET" },
      3000
    );
    if (!res.ok) return null;
    const vectorsCfg = res.data?.result?.config?.params?.vectors;
    if (vectorsCfg && typeof (vectorsCfg as { size?: number }).size === "number") {
      return (vectorsCfg as { size: number }).size;
    }
    return null;
  }

  private async recreateCollection(vectorSize: number): Promise<void> {
    await this.request(
      `/collections/${this.collection}`,
      { method: "DELETE" },
      5000
    );
    const created = await this.request(
      `/collections/${this.collection}`,
      {
        method: "PUT",
        body: JSON.stringify({
          vectors: {
            size: vectorSize,
            distance: "Cosine",
          },
        }),
      },
      5000
    );
    if (!created.ok) {
      throw new Error(
        `Qdrant failed to create collection (${created.status}): ${created.raw.slice(0, 180)}`
      );
    }
  }

  private async scrollAllPointHashes(): Promise<Map<string, string>> {
    const existing = new Map<string, string>();
    let offset: string | number | null | undefined = undefined;

    while (true) {
      const body: Record<string, unknown> = {
        limit: 500,
        with_payload: ["chunkHash"],
        with_vector: false,
      };
      if (offset !== undefined && offset !== null) {
        body.offset = offset;
      }

      const res = await this.request<{
        result?: {
          points?: QdrantScrollPoint[];
          next_page_offset?: string | number | null;
        };
      }>(`/collections/${this.collection}/points/scroll`, {
        method: "POST",
        body: JSON.stringify(body),
      });

      if (!res.ok || !res.data?.result) break;
      const points = res.data.result.points ?? [];
      for (const pt of points) {
        if (pt.id && pt.payload?.chunkHash) {
          existing.set(pt.id, pt.payload.chunkHash);
        }
      }
      offset = res.data.result.next_page_offset;
      if (!offset || points.length === 0) break;
    }

    return existing;
  }

  /**
   * Incrementally synchronizes KnowledgeChunks into Qdrant:
   * only embeds chunks whose content or embedding model changed.
   */
  async syncChunks(
    chunks: KnowledgeChunk[],
    embeddingProvider: EmbeddingProvider
  ): Promise<{ indexedCount: number; embeddedNewCount: number }> {
    const currentSize = await this.getCollectionVectorSize();
    const existingHashes =
      currentSize !== null
        ? await this.scrollAllPointHashes()
        : new Map<string, string>();

    const currentIds = new Set<string>();
    const pendingEmbed: Array<{
      uuid: string;
      chunkHash: string;
      chunk: KnowledgeChunk;
    }> = [];

    for (const chunk of chunks) {
      const uuid = chunkIdToUuid(chunk.id);
      const chunkHash = computeChunkHash(chunk, embeddingProvider.name);
      currentIds.add(uuid);

      if (existingHashes.get(uuid) !== chunkHash) {
        pendingEmbed.push({ uuid, chunkHash, chunk });
      }
    }

    const toDelete: string[] = [];
    for (const existingUuid of existingHashes.keys()) {
      if (!currentIds.has(existingUuid)) {
        toDelete.push(existingUuid);
      }
    }

    // If vector dimensions changed (e.g. switching local 1024d <-> Gemini 768d),
    // re-embed all chunks and recreate collection cleanly.
    let itemsToUpsert = pendingEmbed;
    if (itemsToUpsert.length > 0) {
      const vectors = await embeddingProvider.embed(
        itemsToUpsert.map((item) => `${item.chunk.title}. ${item.chunk.content}`),
        { taskType: "RETRIEVAL_DOCUMENT" }
      );
      const dim = vectors[0]?.length ?? 0;
      if (dim === 0) {
        throw new Error("Embedding provider returned empty vectors.");
      }

      let finalVectors = vectors;
      if (currentSize === null || currentSize !== dim) {
        await this.recreateCollection(dim);
        if (itemsToUpsert.length < chunks.length) {
          itemsToUpsert = chunks.map((chunk) => ({
            uuid: chunkIdToUuid(chunk.id),
            chunkHash: computeChunkHash(chunk, embeddingProvider.name),
            chunk,
          }));
          finalVectors = await embeddingProvider.embed(
            itemsToUpsert.map(
              (item) => `${item.chunk.title}. ${item.chunk.content}`
            ),
            { taskType: "RETRIEVAL_DOCUMENT" }
          );
        }
      }

      const UPSERT_BATCH = 100;
      for (let i = 0; i < itemsToUpsert.length; i += UPSERT_BATCH) {
        const batchItems = itemsToUpsert.slice(i, i + UPSERT_BATCH);
        const batchPoints = batchItems.map((item, idx) => ({
          id: item.uuid,
          vector: finalVectors[i + idx],
          payload: {
            ...item.chunk,
            chunkHash: item.chunkHash,
          },
        }));

        const up = await this.request(
          `/collections/${this.collection}/points?wait=true`,
          {
            method: "PUT",
            body: JSON.stringify({ points: batchPoints }),
          },
          15000
        );
        if (!up.ok) {
          throw new Error(
            `Qdrant upsert error (${up.status}): ${up.raw.slice(0, 180)}`
          );
        }
      }
    }

    if (toDelete.length > 0 && currentSize !== null) {
      await this.request(
        `/collections/${this.collection}/points/delete?wait=true`,
        {
          method: "POST",
          body: JSON.stringify({ points: toDelete }),
        },
        10000
      );
    }

    return {
      indexedCount: chunks.length,
      embeddedNewCount: itemsToUpsert.length,
    };
  }

  async search(
    queryVector: number[],
    limit = 12
  ): Promise<VectorSearchHit[]> {
    const res = await this.request<{ result?: QdrantSearchHit[] }>(
      `/collections/${this.collection}/points/search`,
      {
        method: "POST",
        body: JSON.stringify({
          vector: queryVector,
          limit,
          with_payload: true,
        }),
      },
      5000
    );

    if (!res.ok || !res.data?.result) {
      throw new Error(
        `Qdrant search error (${res.status}): ${res.raw.slice(0, 180)}`
      );
    }

    return res.data.result
      .filter((hit) => Boolean(hit.payload?.content))
      .map((hit) => {
        const p = hit.payload!;
        return {
          chunk: {
            id: p.id,
            title: p.title,
            sourceLabel: p.sourceLabel,
            sourceUrl: p.sourceUrl,
            category: p.category,
            content: p.content,
            keywords: Array.isArray(p.keywords) ? p.keywords : [],
          },
          vectorScore: hit.score,
        };
      });
  }
}

export function createQdrantVectorStore(): QdrantVectorStore | null {
  const mode = (process.env.RAG_VECTOR_STORE ?? "memory").toLowerCase();
  const url = process.env.QDRANT_URL?.trim();
  if (mode !== "qdrant" || !url) {
    return null;
  }
  const collection = process.env.QDRANT_COLLECTION?.trim() || "calpine_knowledge";
  return new QdrantVectorStore(url, collection, process.env.QDRANT_API_KEY);
}
