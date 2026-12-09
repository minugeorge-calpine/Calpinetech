"use client";

import React from "react";
import { motion } from "framer-motion";
import type { FeaturesSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";
import { useTheme } from "@/components/theme/ThemeProvider";

export function FeaturesSection({ data }: { data: FeaturesSectionData }) {
  const { effectiveAnimations } = useTheme();

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-20">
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
          <p className="mt-4 text-base text-[var(--theme-text-muted)]">
            {data.subtitle}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={effectiveAnimations ? { opacity: 0, y: 14 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="flex flex-col justify-between border border-[var(--theme-border)] bg-[var(--theme-surface)] p-6"
              style={{
                borderRadius: "var(--theme-card-radius)",
                boxShadow: "var(--theme-shadow)",
              }}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--theme-primary)]"
                    style={{ backgroundColor: "var(--theme-accent-soft)" }}
                  >
                    <DynamicIcon name={item.icon} className="h-5 w-5" />
                  </div>
                  {item.metric && (
                    <span
                      className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--theme-primary)]"
                      style={{ backgroundColor: "var(--theme-accent-soft)" }}
                    >
                      {item.metric}
                    </span>
                  )}
                </div>
                <h3
                  className="mt-5 text-base font-bold text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--theme-heading-font)" }}
                >
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--theme-text-muted)]">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
