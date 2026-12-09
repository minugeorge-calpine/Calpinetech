import { NextRequest, NextResponse } from "next/server";
import { getRagHealth, runRagQuery, streamRagQuery } from "@/lib/rag/engine";
import { checkRateLimit } from "@/lib/rag/cache";
import type { RAGQueryRequest } from "@/types/rag";

const RATE_LIMIT_MAX_REQUESTS = Number(process.env.RAG_RATE_LIMIT_RPM || 20);
const MAX_HISTORY_MESSAGE_CHARS = 1000;

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

export async function GET() {
  try {
    const health = await getRagHealth();
    return NextResponse.json(health);
  } catch (error) {
    console.error("[api/rag] Health check failed:", error);
    return NextResponse.json(
      { error: "RAG index initialization failed." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    if (await checkRateLimit(clientIp, RATE_LIMIT_MAX_REQUESTS, 60)) {
      return NextResponse.json(
        {
          error:
            "Too many questions in a short time. Please wait a minute and try again.",
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as Partial<RAGQueryRequest>;
    const query = typeof body.query === "string" ? body.query.trim() : "";

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: "Please provide a valid question (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (query.length > 500) {
      return NextResponse.json(
        { error: "Question is too long (maximum 500 characters)." },
        { status: 400 }
      );
    }

    const safeTopK =
      typeof body.topK === "number" && Number.isFinite(body.topK)
        ? Math.min(8, Math.max(1, Math.trunc(body.topK)))
        : undefined;

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string" &&
              m.content.trim().length > 0
          )
          .slice(-8)
          .map((m) => ({
            role: m.role,
            content: m.content.trim().slice(0, MAX_HISTORY_MESSAGE_CHARS),
          }))
      : [];

    if (body.stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const send = (payload: unknown) => {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
            );
          };
          try {
            await streamRagQuery(query, safeTopK, safeHistory, send);
          } catch (err) {
            console.error("[api/rag] Stream error:", err);
            send({
              type: "error",
              error: "Unable to process your question right now. Please try again.",
            });
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    const result = await runRagQuery(query, safeTopK, safeHistory);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[api/rag] Query error:", error);
    return NextResponse.json(
      { error: "Unable to process your question right now. Please try again." },
      { status: 500 }
    );
  }
}
