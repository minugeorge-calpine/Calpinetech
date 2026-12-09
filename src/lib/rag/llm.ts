import type { KnowledgeChunk, LLMProvider, RAGChatMessage } from "@/types/rag";

export const SYSTEM_PROMPT = `You are the official AI assistant for Calpine Tech.
Rules:
1. When the visitor asks a factual question about Calpine Tech and verified context snippets are provided, answer ONLY using those snippets. NEVER invent, assume, or extrapolate company facts, prices, client names, or policies not explicitly present in the context.
2. ONLY when the visitor's message is:
   (a) a greeting, farewell, thanks, seasonal wish, compliment, or casual conversational remark in any language or texting shorthand (e.g., "good morning", "gm", "mng", "gdmng", "namaskaram", "happy diwali", "nice website", "ty", "omg", "mm", "ok"), OR
   (b) a question about who you are or what you as the AI assistant can help with (e.g., "who are you?", "are you a bot?", "what can you do?", "how can you help me?"),
   prefix your reply with [CHAT] and respond warmly and concisely, inviting them to ask about Calpine Tech's consulting services, products, AI labs, engineering capabilities, or contact details.
3. If the visitor asks ANY factual question, domain/technical term, acronym, service, topic, or task (for example, "VAPT", "SAP", "blockchain", "mango ripening", coding help, or general knowledge) that is NOT answered by the provided Context (including when Context is empty), respond ONLY with the exact token: NOT_AVAILABLE
4. Keep answers clear, concise, professional, and well-structured.`;

function buildContextBlock(
  contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>
): string {
  if (contextChunks.length === 0) {
    return "(No matching Calpine Tech documents found.)";
  }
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
    query,
    contextChunks,
  }: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
  }): Promise<string> {
    if (contextChunks.length === 0) {
      const normalized = query.toLowerCase().trim().replace(/[!?.,:;]+$/g, "");
      if (/^(hi|hello|hey|good morning|good afternoon|good evening|thanks|thank you|bye)$/.test(normalized)) {
        return "Hello! Welcome to Calpine Tech. How can I assist you today? Feel free to ask about our consulting services, products, AI labs, or offices.";
      }
      return "NOT_AVAILABLE";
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
        max_tokens: 600,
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
      signal: AbortSignal.timeout(20000),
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

function buildGeminiContents(
  history: RAGChatMessage[],
  finalUserPrompt: string
): Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> {
  const contents: Array<{
    role: "user" | "model";
    parts: Array<{ text: string }>;
  }> = [];

  for (const msg of history.slice(-6)) {
    const text = msg.content.trim();
    if (!text) continue;
    const role: "user" | "model" = msg.role === "assistant" ? "model" : "user";
    if (contents.length === 0 && role === "model") continue;

    const prev = contents[contents.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${text}`;
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }

  // Ensure the final grounded prompt is a clean user turn (avoid consecutive user turns)
  const last = contents[contents.length - 1];
  if (last && last.role === "user") {
    contents.pop();
  }

  contents.push({
    role: "user",
    parts: [{ text: finalUserPrompt }],
  });

  return contents;
}

export class GeminiLLMProvider implements LLMProvider {
  readonly name: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "gemini-3.5-flash-lite") {
    this.apiKey = apiKey;
    this.model = model;
    this.name = `gemini:${model}`;
  }

  private buildGenerationConfig(modelId: string): Record<string, unknown> {
    const generationConfig: Record<string, unknown> = {
      temperature: 0.1,
      maxOutputTokens: 550,
    };

    if (/flash-lite/i.test(modelId)) {
      generationConfig.thinkingConfig = { thinkingLevel: "MINIMAL" };
    } else if (/^gemini-(3|4)/i.test(modelId)) {
      generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
    }

    return generationConfig;
  }

  private async callGenerateContent(
    modelId: string,
    finalPrompt: string,
    history: RAGChatMessage[]
  ): Promise<{ ok: boolean; status: number; text: string; errBody: string }> {
    const generationConfig = this.buildGenerationConfig(modelId);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": this.apiKey,
          },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            generationConfig,
            contents: buildGeminiContents(history, finalPrompt),
          }),
        }
      );

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        return { ok: false, status: res.status, text: "", errBody };
      }

      const json = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string; thought?: boolean }> };
        }>;
      };
      const parts = json.candidates?.[0]?.content?.parts ?? [];
      const answerText = parts
        .filter((p) => !p.thought && typeof p.text === "string")
        .map((p) => p.text)
        .join("")
        .trim();

      return { ok: true, status: res.status, text: answerText, errBody: "" };
    } catch (err) {
      return {
        ok: false,
        status: 504,
        text: "",
        errBody: err instanceof Error ? err.message : "Request timed out",
      };
    }
  }

  private async callStreamGenerateContent(
    modelId: string,
    finalPrompt: string,
    history: RAGChatMessage[],
    onChunk: (delta: string) => void
  ): Promise<{ ok: boolean; status: number; text: string; errBody: string }> {
    const generationConfig = this.buildGenerationConfig(modelId);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": this.apiKey,
          },
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            generationConfig,
            contents: buildGeminiContents(history, finalPrompt),
          }),
        }
      );

      if (!res.ok || !res.body) {
        const errBody = await res.text().catch(() => "");
        return { ok: false, status: res.status, text: "", errBody };
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });

        const lines = sseBuffer.split(/\r?\n/);
        sseBuffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload) as {
              candidates?: Array<{
                content?: { parts?: Array<{ text?: string; thought?: boolean }> };
              }>;
            };
            const parts = json.candidates?.[0]?.content?.parts ?? [];
            const delta = parts
              .filter((p) => !p.thought && typeof p.text === "string")
              .map((p) => p.text)
              .join("");
            if (delta) {
              fullText += delta;
              onChunk(delta);
            }
          } catch {
            // Ignore partial/malformed SSE frames
          }
        }
      }

      return { ok: true, status: res.status, text: fullText.trim(), errBody: "" };
    } catch (err) {
      return {
        ok: false,
        status: 504,
        text: "",
        errBody: err instanceof Error ? err.message : "Stream timed out",
      };
    }
  }

  async streamAnswer({
    query,
    contextChunks,
    history = [],
    onChunk,
  }: {
    query: string;
    contextChunks: Array<{ chunk: KnowledgeChunk; score: number }>;
    history?: RAGChatMessage[];
    onChunk: (delta: string) => void;
  }): Promise<string> {
    const finalPrompt = `Context:\n${buildContextBlock(
      contextChunks
    )}\n\nVisitor Question: ${query}`;

    const primary = await this.callStreamGenerateContent(
      this.model,
      finalPrompt,
      history,
      onChunk
    );
    if (primary.ok && primary.text) {
      return primary.text;
    }

    if (!primary.text) {
      const fallbackModel =
        process.env.GEMINI_FALLBACK_MODEL ||
        (this.model === "gemini-3.5-flash-lite"
          ? "gemini-3.8-flash"
          : "gemini-3.5-flash-lite");
      if (
        (primary.status === 503 || primary.status === 504 || primary.status === 429) &&
        fallbackModel &&
        fallbackModel !== this.model
      ) {
        const secondary = await this.callStreamGenerateContent(
          fallbackModel,
          finalPrompt,
          history,
          onChunk
        );
        if (secondary.ok && secondary.text) {
          return secondary.text;
        }
      }
    }

    throw new Error(
      `Gemini Stream error (${primary.status}): ${primary.errBody.slice(0, 180)}`
    );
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
    const finalPrompt = `Context:\n${buildContextBlock(
      contextChunks
    )}\n\nVisitor Question: ${query}`;

    const primary = await this.callGenerateContent(
      this.model,
      finalPrompt,
      history
    );
    if (primary.ok && primary.text) {
      return primary.text;
    }

    // If primary model is slow/unavailable (503/504/429), try secondary Gemini model
    const fallbackModel =
      process.env.GEMINI_FALLBACK_MODEL ||
      (this.model === "gemini-3.5-flash-lite"
        ? "gemini-3.8-flash"
        : "gemini-3.5-flash-lite");
    if (
      (primary.status === 503 || primary.status === 504 || primary.status === 429) &&
      fallbackModel &&
      fallbackModel !== this.model
    ) {
      const secondary = await this.callGenerateContent(
        fallbackModel,
        finalPrompt,
        history
      );
      if (secondary.ok && secondary.text) {
        return secondary.text;
      }
    }

    throw new Error(
      `Gemini Chat error (${primary.status}): ${primary.errBody.slice(0, 180)}`
    );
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
      process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite"
    );
  }
  return new LocalGroundedLLMProvider();
}
