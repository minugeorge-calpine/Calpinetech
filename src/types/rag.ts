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
}

export interface RAGQueryResponse {
  answer: string;
  sources: SourceReference[];
  grounded: boolean;
  followUpSuggestions?: string[];
  provider: {
    llm: string;
    embedding: string;
  };
  latencyMs: number;
}

export interface EmbeddingProvider {
  readonly name: string;
  embed(texts: string[]): Promise<number[][]>;
}

export interface LLMProvider {
  readonly name: string;
  generateAnswer(params: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
    history?: RAGChatMessage[];
  }): Promise<string>;
}
