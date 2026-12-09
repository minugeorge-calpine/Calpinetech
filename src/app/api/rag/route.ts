import { NextRequest, NextResponse } from "next/server";
import { getRagHealth, runRagQuery } from "@/lib/rag/engine";
import type { RAGQueryRequest } from "@/types/rag";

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

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string"
          )
          .slice(-8)
      : [];

    const result = await runRagQuery(query, body.topK, safeHistory);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[api/rag] Query error:", error);
    return NextResponse.json(
      { error: "Unable to process your question right now. Please try again." },
      { status: 500 }
    );
  }
}
