"use client";

import React from "react";
import { motion } from "framer-motion";
import type { StatisticsSectionData } from "@/types/content";
import { useTheme } from "@/components/theme/ThemeProvider";

export function StatisticsSection({ data }: { data: StatisticsSectionData }) {
  const { effectiveAnimations } = useTheme();

  return (
    <section
      id={data.id}
      className="border-y border-[var(--theme-border)] bg-[var(--theme-surface)] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {(data.eyebrow || data.title) && (
          <div className="mb-10 text-center">
            {data.eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--theme-primary)]">
                {data.eyebrow}
              </p>
            )}
            {data.title && (
              <h2
                className="mt-2 text-2xl font-bold text-[var(--theme-text)] sm:text-3xl"
                style={{ fontFamily: "var(--theme-heading-font)" }}
              >
                {data.title}
              </h2>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={effectiveAnimations ? { opacity: 0, y: 12 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="border border-[var(--theme-border)] bg-[var(--theme-bg)] p-6 transition-shadow hover:shadow-md"
              style={{
                borderRadius: "var(--theme-card-radius)",
                boxShadow: "var(--theme-shadow)",
              }}
            >
              <div
                className="text-3xl font-bold tracking-tight text-[var(--theme-primary)] sm:text-4xl"
                style={{ fontFamily: "var(--theme-heading-font)" }}
              >
                {stat.value}
              </div>
              <div className="mt-2 text-sm font-semibold text-[var(--theme-text)]">
                {stat.label}
              </div>
              {stat.detail && (
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  {stat.detail}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
