"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, RotateCcw, X } from "lucide-react";
import type { HeroSectionData } from "@/types/content";
import type { RAGChatMessage, RAGQueryResponse } from "@/types/rag";
import { useTheme } from "@/components/theme/ThemeProvider";

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0F241D]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function FormattedAnswer({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let isFirstParagraph = true;

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={keyPrefix} className="my-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#22332D]">
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInlineBold(item)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(`list-${index}`);
      return;
    }

    const bulletMatch = trimmed.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
      return;
    }

    flushList(`list-${index}`);
    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(<h4 key={`h-${index}`}>{renderInlineBold(headingMatch[1])}</h4>);
      isFirstParagraph = false;
    } else if (isFirstParagraph && lines.filter((l) => l.trim()).length > 1) {
      blocks.push(<h4 key={`h-${index}`}>{renderInlineBold(trimmed)}</h4>);
      isFirstParagraph = false;
    } else {
      blocks.push(<p key={`p-${index}`}>{renderInlineBold(trimmed)}</p>);
      isFirstParagraph = false;
    }
  });

  flushList("list-end");
  return <>{blocks}</>;
}

interface HeroChatTurn {
  id: string;
  query: string;
  response?: RAGQueryResponse;
  error?: string;
  pending?: boolean;
}

export function HeroSection({ data }: { data: HeroSectionData }) {
  const [query, setQuery] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");
  const [turns, setTurns] = useState<HeroChatTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const latestTurnRef = useRef<HTMLDivElement>(null);
  const { activeTheme } = useTheme();

  const isHome = data.variant === "home";
  const isDefaultEmerald = activeTheme.id === "default";
  const isChatActive = turns.length > 0;

  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;

    const frame = requestAnimationFrame(() => {
      if (turns.length <= 1) {
        container.scrollTop = 0;
      } else if (latestTurnRef.current) {
        container.scrollTop = latestTurnRef.current.offsetTop;
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [turns, loading]);

  const buildHistory = (existingTurns: HeroChatTurn[]): RAGChatMessage[] => {
    const history: RAGChatMessage[] = [];
    for (const t of existingTurns) {
      if (t.query && t.response?.answer && t.response.grounded !== false) {
        history.push({ role: "user", content: t.query });
        history.push({ role: "assistant", content: t.response.answer });
      }
    }
    return history.slice(-8);
  };

  const sendMessage = async (rawText: string, isFollowUp = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const history = buildHistory(turns);
    const turnId = `turn-${Date.now()}`;

    setLoading(true);
    if (isFollowUp) {
      setFollowUpInput("");
    } else {
      setQuery(trimmed);
    }

    setTurns((prev) => [...prev, { id: turnId, query: trimmed, pending: true }]);

    try {
      const res = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, topK: 4, history, stream: true }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (res.ok && contentType.includes("text/event-stream") && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let answerSoFar = "";
        let latestResponse: RAGQueryResponse | undefined;
        let receivedDone = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split("\n\n");
          buffer = events.pop() ?? "";

          for (const rawEvent of events) {
            const dataLines = rawEvent
              .split("\n")
              .filter((line) => line.startsWith("data:"))
              .map((line) => line.slice(5).trim());
            if (dataLines.length === 0) continue;

            let eventPayload: {
              type?: string;
              text?: string;
              sources?: RAGQueryResponse["sources"];
              grounded?: boolean;
              followUpSuggestions?: string[];
              provider?: RAGQueryResponse["provider"];
              response?: RAGQueryResponse;
              error?: string;
            };
            try {
              eventPayload = JSON.parse(dataLines.join("\n"));
            } catch {
              continue;
            }

            if (eventPayload.type === "meta") {
              latestResponse = {
                answer: answerSoFar,
                sources: eventPayload.sources ?? [],
                grounded: eventPayload.grounded ?? false,
                followUpSuggestions: eventPayload.followUpSuggestions,
                provider: eventPayload.provider ?? {
                  embedding: "gemini",
                  llm: "gemini",
                },
                latencyMs: 0,
              };
              setTurns((prev) =>
                prev.map((t) =>
                  t.id === turnId
                    ? { ...t, pending: answerSoFar.length === 0, response: latestResponse }
                    : t
                )
              );
            } else if (eventPayload.type === "delta" && eventPayload.text) {
              answerSoFar += eventPayload.text;
              latestResponse = latestResponse
                ? { ...latestResponse, answer: answerSoFar }
                : {
                    answer: answerSoFar,
                    sources: [],
                    grounded: true,
                    provider: { embedding: "gemini", llm: "gemini" },
                    latencyMs: 0,
                  };
              setTurns((prev) =>
                prev.map((t) =>
                  t.id === turnId
                    ? { ...t, pending: false, response: latestResponse }
                    : t
                )
              );
            } else if (eventPayload.type === "done" && eventPayload.response) {
              receivedDone = true;
              setTurns((prev) =>
                prev.map((t) =>
                  t.id === turnId
                    ? { ...t, pending: false, response: eventPayload.response }
                    : t
                )
              );
            } else if (eventPayload.type === "error") {
              setTurns((prev) =>
                prev.map((t) =>
                  t.id === turnId
                    ? {
                        ...t,
                        pending: false,
                        error: eventPayload.error ?? "Unable to process your question.",
                      }
                    : t
                )
              );
            }
          }
        }

        if (!receivedDone && latestResponse) {
          setTurns((prev) =>
            prev.map((t) => (t.id === turnId ? { ...t, pending: false } : t))
          );
        }
        return;
      }

      const json = (await res.json()) as RAGQueryResponse & { error?: string };
      if (!res.ok || json.error) {
        setTurns((prev) =>
          prev.map((t) =>
            t.id === turnId
              ? {
                  ...t,
                  pending: false,
                  error: json.error ?? "Unable to process your question.",
                }
              : t
          )
        );
      } else {
        setTurns((prev) =>
          prev.map((t) =>
            t.id === turnId ? { ...t, pending: false, response: json } : t
          )
        );
      }
    } catch {
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                pending: false,
                error: "Network error while contacting Calpine AI.",
              }
            : t
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setTurns([]);
    setQuery("");
    setFollowUpInput("");
  };

  if (!isHome) {
    return (
      <section
        id={data.id}
        className="hero hero-new"
        style={{
          minHeight: "420px",
          height: "auto",
          paddingTop: "145px",
          paddingBottom: "80px",
          background:
            "linear-gradient(180deg, var(--theme-hero-from) 0%, var(--theme-hero-via) 55%, var(--theme-hero-to) 100%)",
        }}
      >
        <div className="hero-content" style={{ paddingTop: 0 }}>
          {data.badge && (
            <span className="mb-4 inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-medium tracking-wide text-white/95">
              {data.badge}
            </span>
          )}
          <h1 className="text-4xl font-normal tracking-tight text-white sm:text-5xl">
            {data.title}{" "}
            {data.highlightedText && <span>{data.highlightedText}</span>}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed !text-white/90 sm:text-lg">
            {data.subtitle}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id={data.id}
      className={`hero hero-new home-bg hero-section ${
        isChatActive ? "hero-chat-open" : ""
      }`}
      style={
        !isDefaultEmerald
          ? {
              backgroundImage: "none",
              background:
                "linear-gradient(180deg, var(--theme-hero-from) 0%, var(--theme-hero-via) 58%, var(--theme-hero-to) 92%, var(--theme-bg) 100%)",
            }
          : undefined
      }
    >
      <div className="hero-content">
        <h1>
          {data.title}{" "}
          {data.highlightedText && <span>{data.highlightedText}</span>}
          {data.titleLine2 && (
            <>
              <br />
              {data.titleLine2}
            </>
          )}
        </h1>

        <p className="hero-description">{data.subtitle}</p>

        {data.aiSearch?.enabled && (
          <>
            {!isChatActive ? (
              <>
                <div className="ai-search-wrapper">
                  <form
                    className="ai-search"
                    id="aiSearchForm"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendMessage(query, false);
                    }}
                  >
                    <div className="ai-left">
                      <div className="ai-icon">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/assets/image/span.ai-plus.svg"
                          alt="Calpine AI"
                          className="src"
                        />
                      </div>

                      <input
                        type="text"
                        id="aiSearchInput"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={data.aiSearch.placeholder}
                        aria-label={data.aiSearch.placeholder}
                        autoComplete="off"
                        disabled={loading}
                      />
                    </div>

                    <div className="explore-wrapper">
                      <button
                        className="explore-btn"
                        id="exploreBtn"
                        type="submit"
                        disabled={loading}
                        aria-label="Submit question to Calpine AI"
                      >
                        {loading ? (
                          <Loader2 className="h-4 w-4 animate-spin text-[#4E8E27]" />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src="/assets/image/Button-send.svg" alt="" />
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Suggestions */}
                {data.aiSearch.quickActions &&
                  data.aiSearch.quickActions.length > 0 && (
                    <div className="suggestions-flex">
                      <div className="suggestions">
                        {data.aiSearch.quickActions.map((action) =>
                          action.href ? (
                            <Link
                              key={action.label}
                              href={action.href}
                              className="suggestion-btn"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src="/assets/image/message-dot.svg" alt="" />
                              {action.label}
                            </Link>
                          ) : (
                            <button
                              key={action.label}
                              type="button"
                              className="suggestion-btn"
                              onClick={() =>
                                void sendMessage(
                                  action.query ?? action.label,
                                  false
                                )
                              }
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src="/assets/image/message-dot.svg" alt="" />
                              {action.label}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </>
            ) : (
              /* Active Expanded Chat Section matching chat-section-exapand.html */
              <section className="calpine-chat-section">
                <div className="calpine-chat-container">
                  <div className="calpine-chat-topbar">
                    <button
                      type="button"
                      onClick={resetChat}
                      aria-label="Close AI chat"
                      className="calpine-chat-close"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div ref={chatScrollRef} className="scroll-section-chat">
                    {turns.map((turn, turnIndex) => {
                      const isLatest = turnIndex === turns.length - 1;

                      return (
                        <React.Fragment key={turn.id}>
                          <div
                            ref={isLatest ? latestTurnRef : undefined}
                            className="calpine-chat-header"
                          >
                            <button
                              type="button"
                              className="calpine-explore-btn"
                            >
                              {turn.query}
                            </button>
                          </div>

                          {/* AI Response */}
                          <div className="calpine-response-wrapper">
                            <div className="calpine-response-icon">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src="/assets/image/span.ai-plus.svg"
                                alt="Calpine AI"
                              />
                            </div>

                            <div className="calpine-response-content">
                              {turn.pending && !turn.response?.answer ? (
                                <div className="flex items-center gap-2 text-xs text-[#3D4845]">
                                  <Loader2 className="h-4 w-4 animate-spin text-[#6BB632]" />
                                  <span>Calpine AI is thinking...</span>
                                </div>
                              ) : turn.error ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  <p>{turn.error}</p>
                                  <button
                                    type="button"
                                    disabled={loading}
                                    onClick={() => void sendMessage(turn.query, true)}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#EAF7EE] px-2.5 py-1 text-[11px] font-medium text-[#2F6E39] hover:bg-[#DCF1E2] disabled:opacity-50"
                                  >
                                    <RotateCcw className="h-3 w-3" />
                                    Retry
                                  </button>
                                </div>
                              ) : (
                                turn.response && (
                                  <>
                                    <FormattedAnswer text={turn.response.answer} />

                                    {turn.response.didYouMean &&
                                      turn.response.didYouMean.length > 0 && (
                                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                          {turn.response.didYouMean.map(
                                            (suggestion) => (
                                              <button
                                                key={suggestion}
                                                type="button"
                                                disabled={loading}
                                                onClick={() =>
                                                  void sendMessage(
                                                    suggestion,
                                                    true
                                                  )
                                                }
                                                className="cursor-pointer rounded-full border border-[#CBE7D2] bg-[#F3FBF5] px-3 py-1 text-left text-[11px] font-medium text-[#1F5E2B] transition hover:bg-[#E1F4E6] disabled:opacity-50"
                                              >
                                                {suggestion}
                                              </button>
                                            )
                                          )}
                                        </div>
                                      )}

                                    {turn.response.sources.length > 0 && (
                                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#E4EEE7] pt-2">
                                        {turn.response.sources.map((src) => (
                                          <Link
                                            key={src.id}
                                            href={src.sourceUrl}
                                            className="inline-flex items-center gap-1 rounded-full bg-[#EAF7EE] px-2.5 py-0.5 text-[11px] font-medium text-[#2F6E39] hover:underline"
                                          >
                                            <span>{src.sourceLabel}</span>
                                            <ExternalLink className="h-2.5 w-2.5" />
                                          </Link>
                                        ))}
                                      </div>
                                    )}
                                  </>
                                )
                              )}
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Bottom Search Input */}
                  <form
                    className="calpine-chat-input"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendMessage(followUpInput, true);
                    }}
                  >
                    <div className="calpine-input-icon">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/assets/image/span.ai-plus.svg" alt="" />
                    </div>

                    <input
                      type="text"
                      value={followUpInput}
                      onChange={(e) => setFollowUpInput(e.target.value)}
                      placeholder={data.aiSearch.placeholder}
                      aria-label={data.aiSearch.placeholder}
                      disabled={loading}
                    />

                    <button
                      type="submit"
                      className="calpine-send-btn"
                      disabled={loading || !followUpInput.trim()}
                      aria-label="Send"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/assets/image/Button-send.svg" alt="Send" />
                    </button>
                  </form>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </section>
  );
}
