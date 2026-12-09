import type { KnowledgeChunk, LLMProvider, RAGChatMessage } from "@/types/rag";

const SYSTEM_PROMPT = `You are the official AI assistant for Calpine Tech.
Rules:
1. Answer ONLY using the verified context snippets provided below.
2. NEVER invent, assume, or extrapolate company facts, prices, client names, or policies not explicitly present in the context.
3. If the context does not contain enough information to answer the question, state clearly that this information is not available in Calpine Tech's official published content and suggest contacting hello@calpinetech.com.
4. Keep answers clear, concise, professional, and well-structured.`;

function buildContextBlock(
  contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>
): string {
  return contextChunks
    .map(
      ({ chunk }, i) =>
        `[Source ${i + 1}: ${chunk.sourceLabel}]\n${chunk.content}`
    )
    .join("\n\n");
}

export class LocalGroundedLLMProvider implements LLMProvider {
  readonly name = "local-grounded-synthesizer";

  async generateAnswer({
    contextChunks,
  }: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
  }): Promise<string> {
    if (contextChunks.length === 0) {
      return "I don't have verified information on that topic in Calpine Tech's official website content. Please reach out directly to our team at hello@calpinetech.com or visit the Contact page for assistance.";
    }

    const top = contextChunks[0].chunk;
    const secondary = contextChunks.slice(1, 3).map((c) => c.chunk);

    const lines: string[] = [];
    // Clean FAQ prefix if present
    const primaryText = top.content
      .replace(/^Question:\s*.*?\s*Answer:\s*/i, "")
      .trim();
    lines.push(primaryText);

    if (secondary.length > 0) {
      const additions = secondary
        .map((c) =>
          c.content.replace(/^Question:\s*.*?\s*Answer:\s*/i, "").trim()
        )
        .filter((txt) => txt !== primaryText)
        .slice(0, 2);

      if (additions.length > 0) {
        lines.push("");
        lines.push("Additional verified details:");
        additions.forEach((add) => {
          const concise = add.length > 260 ? `${add.slice(0, 257)}...` : add;
          lines.push(`• ${concise}`);
        });
      }
    }

    return lines.join("\n");
  }
}

export class OpenAILLMProvider implements LLMProvider {
  readonly name: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "gpt-4o-mini") {
    this.apiKey = apiKey;
    this.model = model;
    this.name = `openai:${model}`;
  }

  async generateAnswer({
    query,
    contextChunks,
    history = [],
  }: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
    history?: RAGChatMessage[];
  }): Promise<string> {
    const recentHistory = history.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.1,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...recentHistory,
          {
            role: "user",
            content: `Context:\n${buildContextBlock(
              contextChunks
            )}\n\nVisitor Question: ${query}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI Chat error (${res.status})`);
    }
    const json = (await res.json()) as {
      choices: Array<{ message: { content: string } }>;
    };
    return json.choices[0]?.message?.content?.trim() ?? "";
  }
}

export class GeminiLLMProvider implements LLMProvider {
  readonly name: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "gemini-2.0-flash") {
    this.apiKey = apiKey;
    this.model = model;
    this.name = `gemini:${model}`;
  }

  async generateAnswer({
    query,
    contextChunks,
  }: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
  }): Promise<string> {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          generationConfig: { temperature: 0.1 },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Context:\n${buildContextBlock(
                    contextChunks
                  )}\n\nVisitor Question: ${query}`,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini Chat error (${res.status})`);
    }
    const json = (await res.json()) as {
      candidates: Array<{ content: { parts: Array<{ text: string }> } }>;
    };
    return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
  }
}

export function createLLMProvider(): LLMProvider {
  const provider = (process.env.RAG_LLM_PROVIDER ?? "local").toLowerCase();
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    return new OpenAILLMProvider(
      process.env.OPENAI_API_KEY,
      process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini"
    );
  }
  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    return new GeminiLLMProvider(
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_CHAT_MODEL || "gemini-2.0-flash"
    );
  }
  return new LocalGroundedLLMProvider();
}
