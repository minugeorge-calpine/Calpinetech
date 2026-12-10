export interface KnowledgeChunk {
  id: string;
  title: string;
  sourceLabel: string;
  sourceUrl: string;
  category: string;
  content: string;
  keywords: string[];
}

export interface IndexedChunk extends KnowledgeChunk {
  embedding: number[];
}

export interface SourceReference {
  id: string;
  title: string;
  sourceLabel: string;
  sourceUrl: string;
  excerpt: string;
  score: number;
}

export interface RAGChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface RAGQueryRequest {
  query: string;
  topK?: number;
  history?: RAGChatMessage[];
  stream?: boolean;
}

export type EmbeddingTaskType = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

export interface RAGQueryResponse {
  answer: string;
  sources: SourceReference[];
  grounded: boolean;
  fallbackUsed?: boolean;
  cacheHit?: boolean;
  cacheLayer?: "memory" | "redis" | "miss";
  followUpSuggestions?: string[];
  didYouMean?: string[];
  provider: {
    llm: string;
    embedding: string;
    vectorStore?: string;
  };
  latencyMs: number;
}

export interface EmbeddingProvider {
  readonly name: string;
  embed(
    texts: string[],
    options?: { taskType?: EmbeddingTaskType }
  ): Promise<number[][]>;
}

export interface LLMProvider {
  readonly name: string;
  generateAnswer(params: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
    history?: RAGChatMessage[];
  }): Promise<string>;
  streamAnswer?(params: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
    history?: RAGChatMessage[];
    onChunk: (delta: string) => void;
  }): Promise<string>;
  generateSuggestions?(params: {
    query: string;
    candidateChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
  }): Promise<{ message: string; suggestions: string[] } | null>;
}
