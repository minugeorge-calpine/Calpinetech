"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { ServicesSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";
import { useTheme } from "@/components/theme/ThemeProvider";

export function ServicesSection({ data }: { data: ServicesSectionData }) {
  const { effectiveAnimations } = useTheme();
  const isDetailed = data.layout === "detailed";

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
          <p className="mt-4 text-base leading-relaxed text-[var(--theme-text-muted)]">
            {data.subtitle}
          </p>
        </div>

        <div
          className={`mt-14 grid grid-cols-1 gap-6 ${
            isDetailed ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {data.items.map((service, idx) => (
            <motion.article
              key={service.id}
              id={service.id}
              initial={effectiveAnimations ? { opacity: 0, y: 16 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="group flex flex-col justify-between border border-[var(--theme-border)] bg-[var(--theme-surface)] p-7 transition-all hover:-translate-y-1 hover:border-[var(--theme-primary)]/40"
              style={{
                borderRadius: "var(--theme-card-radius)",
                boxShadow: "var(--theme-shadow)",
              }}
            >
              <div>
                <div
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl text-[var(--theme-primary)]"
                  style={{ backgroundColor: "var(--theme-accent-soft)" }}
                >
                  <DynamicIcon name={service.icon} className="h-6 w-6" />
                </div>
                <h3
                  className="mt-5 text-xl font-bold text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--theme-heading-font)" }}
                >
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--theme-text-muted)]">
                  {service.description}
                </p>

                {service.capabilities && service.capabilities.length > 0 && (
                  <ul className="mt-5 space-y-2 border-t border-[var(--theme-border)] pt-4">
                    {service.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-center gap-2 text-xs font-medium text-[var(--theme-text)]"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[var(--theme-primary)]"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {service.href && (
                <div className="mt-6 pt-2">
                  <Link
                    href={service.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)] transition-all group-hover:gap-2.5"
                  >
                    <span>Explore capability</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </motion.article>
          ))}
        </div>

        {data.cta && (
          <div className="mt-12 text-center">
            <Link
              href={data.cta.href}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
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
