import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getRagHealth, runRagQuery, streamRagQuery } from "@/lib/rag/engine";
import { checkRateLimit } from "@/lib/rag/cache";
import type { RAGQueryRequest } from "@/types/rag";

const RATE_LIMIT_MAX_REQUESTS = Number(process.env.RAG_RATE_LIMIT_RPM || 20);
const IP_RATE_LIMIT_MAX_REQUESTS = Number(
  process.env.RAG_IP_RATE_LIMIT_RPM || 200
);
const VISITOR_COOKIE_NAME = "calpine_visitor_id";
const VISITOR_ID_REGEX = /^[a-f0-9-]{16,64}$/i;
const MAX_HISTORY_MESSAGE_CHARS = 1000;

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function getOrCreateVisitorCookie(request: NextRequest): {
  visitorId: string;
  hadCookie: boolean;
} {
  const existing = request.cookies.get(VISITOR_COOKIE_NAME)?.value?.trim();
  if (existing && VISITOR_ID_REGEX.test(existing)) {
    return { visitorId: existing, hadCookie: true };
  }
  return { visitorId: crypto.randomUUID(), hadCookie: false };
}

function attachVisitorCookie(
  response: NextResponse | Response,
  visitorId: string,
  shouldSet: boolean
): NextResponse | Response {
  if (!shouldSet) return response;
  const maxAge = 60 * 60 * 24 * 30;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.headers.append(
    "Set-Cookie",
    `${VISITOR_COOKIE_NAME}=${visitorId}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`
  );
  return response;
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
    const { visitorId, hadCookie } = getOrCreateVisitorCookie(request);

    // 1. Office / network-wide IP ceiling prevents bot floods even if cookies are stripped
    if (await checkRateLimit(`ip:${clientIp}`, IP_RATE_LIMIT_MAX_REQUESTS, 60)) {
      return attachVisitorCookie(
        NextResponse.json(
          {
            error:
              "Too many requests from this network right now. Please wait a minute and try again.",
          },
          { status: 429 }
        ),
        visitorId,
        !hadCookie
      );
    }

    // 2. Per-browser limit (20/min default) isolates each employee on shared office Wi-Fi
    if (
      hadCookie &&
      (await checkRateLimit(
        `usr:${clientIp}:${visitorId}`,
        RATE_LIMIT_MAX_REQUESTS,
        60
      ))
    ) {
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
      return attachVisitorCookie(
        NextResponse.json(
          { error: "Please provide a valid question (at least 2 characters)." },
          { status: 400 }
        ),
        visitorId,
        !hadCookie
      );
    }

    if (query.length > 500) {
      return attachVisitorCookie(
        NextResponse.json(
          { error: "Question is too long (maximum 500 characters)." },
          { status: 400 }
        ),
        visitorId,
        !hadCookie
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

      return attachVisitorCookie(
        new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        }),
        visitorId,
        !hadCookie
      );
    }

    const result = await runRagQuery(query, safeTopK, safeHistory);
    return attachVisitorCookie(NextResponse.json(result), visitorId, !hadCookie);
  } catch (error) {
    console.error("[api/rag] Query error:", error);
    return NextResponse.json(
      { error: "Unable to process your question right now. Please try again." },
      { status: 500 }
    );
  }
}
