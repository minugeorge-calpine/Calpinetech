"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { AboutSectionData } from "@/types/content";
import { SafeImage } from "@/components/ui/SafeImage";
import { DynamicIcon } from "@/components/ui/Icon";
import { useTheme } from "@/components/theme/ThemeProvider";

export function AboutSection({ data }: { data: AboutSectionData }) {
  const { effectiveAnimations } = useTheme();

  return (
    <section
      id={data.id}
      className="border-y border-[var(--theme-border)] bg-[var(--theme-surface)] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={effectiveAnimations ? { opacity: 0, x: -16 } : false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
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
            <p className="mt-4 text-base leading-relaxed text-[var(--theme-text-muted)]">
              {data.description}
            </p>
            {data.paragraphs?.map((paragraph, i) => (
              <p
                key={i}
                className="mt-4 text-sm leading-relaxed text-[var(--theme-text-muted)]"
              >
                {paragraph}
              </p>
            ))}

            {data.pillars && data.pillars.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {data.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="border border-[var(--theme-border)] bg-[var(--theme-bg)] p-5"
                    style={{ borderRadius: "var(--theme-card-radius)" }}
                  >
                    <div
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--theme-primary)]"
                      style={{ backgroundColor: "var(--theme-accent-soft)" }}
                    >
                      <DynamicIcon name={pillar.icon} className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-[var(--theme-text)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {data.cta && (
              <div className="mt-8">
                <Link
                  href={data.cta.href}
                  className="inline-flex items-center gap-2 border border-[var(--theme-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--theme-primary)] transition-colors hover:bg-[var(--theme-primary)] hover:text-[var(--theme-primary-fg)]"
                  style={{ borderRadius: "var(--theme-btn-radius)" }}
                >
                  <span>{data.cta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </motion.div>

          {data.image && (
            <motion.div
              initial={effectiveAnimations ? { opacity: 0, x: 16 } : false}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <div
                className="overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-bg)] p-2"
                style={{
                  borderRadius: "var(--theme-card-radius)",
                  boxShadow: "var(--theme-shadow)",
                }}
              >
                <SafeImage
                  src={data.image.src}
                  alt={data.image.alt}
                  className="h-auto w-full rounded-xl object-cover"
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
