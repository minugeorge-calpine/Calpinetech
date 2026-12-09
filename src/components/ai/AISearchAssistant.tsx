"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  X,
  Send,
  Sparkles,
  ExternalLink,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import type { NavigationConfig } from "@/types/content";
import type { RAGQueryResponse } from "@/types/rag";

interface ChatEntry {
  id: string;
  query: string;
  response: RAGQueryResponse;
}

export function AISearchAssistant({
  config,
}: {
  config: NavigationConfig["aiAssistant"];
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatEntry[]>([]);

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setInput("");

    try {
      const res = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Search request failed.");
      }

      setHistory((prev) => [
        ...prev,
        {
          id: `${Date.now()}`,
          query: trimmed,
          response: data as RAGQueryResponse,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to query AI assistant."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void askQuestion(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div
          role="dialog"
          aria-label={config.title}
          className="mb-3 flex h-[540px] w-[min(92vw,420px)] flex-col overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg)] shadow-2xl"
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-5 py-4 text-white"
            style={{
              background: `linear-gradient(135deg, var(--theme-hero-from), var(--theme-primary))`,
            }}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">
                  {config.title}
                </h2>
                <p className="text-[11px] text-white/80">
                  RAG Semantic Search · Grounded
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Assistant"
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages / Empty State */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {history.length === 0 ? (
              <div className="space-y-4">
                <p className="text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  {config.subtitle}
                </p>
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-text-muted)]">
                    Suggested Questions
                  </p>
                  {config.suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void askQuestion(q)}
                      className="flex w-full items-center justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--theme-text)] transition-colors hover:border-[var(--theme-primary)]"
                    >
                      <span>{q}</span>
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--theme-primary)]" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              history.map((entry) => (
                <div key={entry.id} className="space-y-2.5">
                  <div className="flex justify-end">
                    <div
                      className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2 text-xs font-medium"
                      style={{
                        backgroundColor: "var(--theme-primary)",
                        color: "var(--theme-primary-fg)",
                      }}
                    >
                      {entry.query}
                    </div>
                  </div>
                  <div className="rounded-2xl rounded-bl-sm border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3.5 text-xs text-[var(--theme-text)]">
                    <div className="whitespace-pre-line leading-relaxed">
                      {entry.response.answer}
                    </div>

                    {entry.response.sources.length > 0 && (
                      <div className="mt-3 border-t border-[var(--theme-border)] pt-2.5">
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text-muted)]">
                          Verified Sources
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {entry.response.sources.map((src) => (
                            <Link
                              key={src.id}
                              href={src.sourceUrl}
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2.5 py-1 text-[10px] font-medium text-[var(--theme-primary)] hover:underline"
                            >
                              <span>{src.sourceLabel}</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between text-[10px] text-[var(--theme-text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3 text-emerald-600" />
                        {entry.response.grounded
                          ? "Grounded in site JSON"
                          : "No match found"}
                      </span>
                      <span>{entry.response.latencyMs}ms</span>
                    </div>
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--theme-text-muted)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--theme-primary)]" />
                <span>Searching verified company content...</span>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)] p-3"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={config.placeholder}
                aria-label="Ask Calpine Tech AI Assistant"
                className="flex-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3.5 py-2 text-xs text-[var(--theme-text)] focus:border-[var(--theme-primary)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send question"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl transition-opacity disabled:opacity-50"
                style={{
                  backgroundColor: "var(--theme-primary)",
                  color: "var(--theme-primary-fg)",
                }}
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-center text-[10px] text-[var(--theme-text-muted)]">
              {config.disclaimer}
            </p>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold shadow-xl transition-transform hover:-translate-y-0.5"
        style={{
          backgroundColor: "var(--theme-primary)",
          color: "var(--theme-primary-fg)",
        }}
        aria-label={config.buttonLabel}
      >
        <Bot className="h-4 w-4" />
        <span>{config.buttonLabel}</span>
      </button>
    </div>
  );
}
