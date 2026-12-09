"use client";

import React from "react";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import type { TestimonialsSectionData } from "@/types/content";
import { useTheme } from "@/components/theme/ThemeProvider";

export function TestimonialsSection({
  data,
}: {
  data: TestimonialsSectionData;
}) {
  const { effectiveAnimations } = useTheme();

  return (
    <section
      id={data.id}
      className="border-y border-[var(--theme-border)] bg-[var(--theme-surface)] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {data.eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--theme-primary)]">
              {data.eyebrow}
            </p>
          )}
          <h2
            className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--theme-text)] sm:text-4xl"
            style={{
              fontFamily: "var(--theme-heading-font)",
              letterSpacing: "var(--theme-letter-spacing)",
            }}
          >
            {data.title}
          </h2>
          {data.subtitle && (
            <p className="mt-4 text-base text-[var(--theme-text-muted)]">
              {data.subtitle}
            </p>
          )}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {data.items.map((item, idx) => (
            <motion.figure
              key={item.id}
              initial={effectiveAnimations ? { opacity: 0, y: 14 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="flex flex-col justify-between border border-[var(--theme-border)] bg-[var(--theme-bg)] p-7"
              style={{
                borderRadius: "var(--theme-card-radius)",
                boxShadow: "var(--theme-shadow)",
              }}
            >
              <div>
                <Quote
                  className="h-7 w-7 text-[var(--theme-primary)] opacity-40"
                  aria-hidden="true"
                />
                <blockquote className="mt-4 text-sm leading-relaxed text-[var(--theme-text)]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-[var(--theme-border)] pt-4">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: "var(--theme-accent-soft)",
                    color: "var(--theme-primary)",
                  }}
                >
                  {item.author
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <div className="text-sm font-bold text-[var(--theme-text)]">
                    {item.author}
                  </div>
                  <div className="text-xs text-[var(--theme-text-muted)]">
                    {item.role}, {item.company}
                  </div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
