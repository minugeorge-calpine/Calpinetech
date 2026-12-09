"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";
import type { FaqSectionData } from "@/types/content";

export function FaqSection({ data }: { data: FaqSectionData }) {
  const categories = useMemo(() => {
    const set = new Set<string>();
    data.items.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ["All", ...Array.from(set)];
  }, [data.items]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [openId, setOpenId] = useState<string | null>(data.items[0]?.id ?? null);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return data.items;
    return data.items.filter((item) => item.category === activeCategory);
  }, [activeCategory, data.items]);

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {data.eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--theme-primary)]">
              {data.eyebrow}
            </p>
          )}
          <h2
            className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--theme-text)] sm:text-4xl"
            style={{ fontFamily: "var(--theme-heading-font)" }}
          >
            {data.title}
          </h2>
          {data.subtitle && (
            <p className="mt-4 text-base text-[var(--theme-text-muted)]">
              {data.subtitle}
            </p>
          )}
        </div>

        {data.showCategoryFilter && categories.length > 2 && (
          <div
            role="tablist"
            aria-label="FAQ Categories"
            className="mt-10 flex flex-wrap justify-center gap-2"
          >
            {categories.map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? "text-[var(--theme-primary-fg)]"
                      : "border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]"
                  }`}
                  style={
                    selected
                      ? { backgroundColor: "var(--theme-primary)" }
                      : undefined
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-10 space-y-3">
          {filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                id={item.id.replace("faq-", "")}
                className="overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] transition-colors"
                style={{ borderRadius: "var(--theme-card-radius)" }}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-primary)]">
                      {item.category}
                    </span>
                    <div className="mt-0.5 text-base font-semibold text-[var(--theme-text)]">
                      {item.question}
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[var(--theme-text-muted)] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[var(--theme-border)] px-6 pb-5 pt-4 text-sm leading-relaxed text-[var(--theme-text-muted)]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {data.cta && (
          <div className="mt-12 text-center">
            <Link
              href={data.cta.href}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
              style={{
                backgroundColor: "var(--theme-primary)",
                color: "var(--theme-primary-fg)",
                borderRadius: "var(--theme-btn-radius)",
              }}
            >
              <span>{data.cta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
