"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import type { SplitFaqSectionData } from "@/types/content";
import { useTheme } from "@/components/theme/ThemeProvider";

export function SplitFaqSection({ data }: { data: SplitFaqSectionData }) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";
  const [openId, setOpenId] = useState<string | null>(null);

  if (data.variant === "labs") {
    return (
      <section id={data.id} className="lab-faq">
        <div className="lab-faq-container">
          <div className="lab-faq-heading">
            <h2>
              {data.titleLine1}
              <br />
              <span>{data.titleHighlight}</span>
            </h2>
            <p>{data.subtitle}</p>
          </div>

          <div className="lab-faq-list">
            {data.items.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`lab-faq-item ${isOpen ? "open" : ""}`}
                >
                  <button
                    type="button"
                    className="lab-faq-question"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <span className="lab-faq-icon">+</span>
                  </button>
                  <div className="lab-faq-answer">
                    <p>{item.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (data.variant === "engineering") {
    return (
      <section id={data.id} className="engineering-faq-section">
        <div className="engineering-faq-container">
          <div className="engineering-faq-intro">
            <h2>
              {data.titleLine1}
              <br />
              <span>{data.titleHighlight}</span>
            </h2>
            <p>{data.subtitle}</p>
          </div>

          <div className="engineering-faq-list">
            {data.items.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`engineering-faq-item ${isOpen ? "is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="engineering-faq-question"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <span className="engineering-faq-icon">+</span>
                  </button>
                  <div className="engineering-faq-answer">
                    <p>{item.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2
              className="text-3xl font-normal leading-tight text-[#111827] sm:text-4xl"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              {data.titleLine1}
              <br />
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: isDefaultEmerald
                    ? "linear-gradient(90deg, #42B862 0%, #27B1B7 100%)"
                    : "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
                }}
              >
                {data.titleHighlight}
              </span>
            </h2>
            <p className="mt-3 text-xs text-[#4B5563] sm:text-sm">
              {data.subtitle}
            </p>
          </div>

          <div className="divide-y divide-[#DCEAE0] lg:col-span-7">
            {data.items.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-[#1F2937] hover:text-[#0E7A4B]"
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0 text-[#0E7A4B]" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-[#6B7280]" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-3 pr-6 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
