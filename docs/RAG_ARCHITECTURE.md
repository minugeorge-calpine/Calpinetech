# AI-Powered RAG Search Architecture

The AI Search Assistant lets visitors ask natural-language questions about Calpine Tech and receive grounded answers with clickable source citations.

## Pipeline Overview

1. **Indexing (`src/lib/rag/indexer.ts`)**: Reads all `content/*.json` pages and `content/documents/*.json` approved corporate documents and converts them into traceable `KnowledgeChunk` records with `sourceLabel` and `sourceUrl`.
2. **Vector Embeddings (`src/lib/rag/embeddings.ts`)**: Encodes all chunks and incoming user queries into dense vectors and ranks chunks using cosine similarity.
3. **Similarity Threshold Gating (`src/lib/rag/engine.ts`)**: Filters out low-relevance chunks using `RAG_MIN_SIMILARITY`. If no chunks meet the threshold, the engine refuses to guess and directs the visitor to official contact channels.
4. **Grounded Answer Synthesis (`src/lib/rag/llm.ts`)**: Generates a concise answer strictly from retrieved chunks with source references.
5. **Server-Side Security (`src/app/api/rag/route.ts`)**: All embedding and LLM calls run exclusively inside the Next.js API route—API keys are never sent to the browser.

## Swapping Providers

Configure providers in `.env.local`:

```env
# Options: local | openai | gemini
RAG_LLM_PROVIDER=openai
RAG_EMBEDDING_PROVIDER=openai

OPENAI_API_KEY=sk-...
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

Or for Google Gemini:

```env
RAG_LLM_PROVIDER=gemini
RAG_EMBEDDING_PROVIDER=gemini

GEMINI_API_KEY=...
GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
GEMINI_EMBEDDING_DIMENSIONS=768

# Optional Redis L2 Cache (falls back to L1 RAM + disk cache if omitted)
REDIS_URL=redis://127.0.0.1:6379
RAG_ANSWER_CACHE_TTL=21600
RAG_QUERY_VEC_CACHE_TTL=86400

# Optional Qdrant Vector DB (falls back to in-memory/disk store if omitted or unreachable)
RAG_VECTOR_STORE=qdrant
QDRANT_URL=http://127.0.0.1:6333
QDRANT_COLLECTION=calpine_knowledge
QDRANT_API_KEY=
```

Or for Local mode (zero API keys required):

```env
RAG_LLM_PROVIDER=local
RAG_EMBEDDING_PROVIDER=local
```

To add another provider (e.g., Anthropic, Azure OpenAI, Cohere, or Ollama), implement the `EmbeddingProvider` or `LLMProvider` interface in `src/types/rag.ts` and register it in `createEmbeddingProvider()` / `createLLMProvider()`.
