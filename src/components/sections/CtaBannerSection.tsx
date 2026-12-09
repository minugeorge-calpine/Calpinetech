"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CtaBannerSectionData } from "@/types/content";

export function CtaBannerSection({ data }: { data: CtaBannerSectionData }) {
  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden px-8 py-14 text-center text-white sm:px-14"
          style={{
            background: `linear-gradient(135deg, var(--theme-hero-from), var(--theme-primary), var(--theme-hero-to))`,
            borderRadius: "var(--theme-card-radius)",
          }}
        >
          <div className="relative mx-auto max-w-2xl">
            {data.eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--theme-accent)]">
                {data.eyebrow}
              </p>
            )}
            <h2
              className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              {data.title}
            </h2>
            <p className="mt-4 text-base text-white/80">{data.subtitle}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <Link
                href={data.primaryCta.href}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: "var(--theme-accent)",
                  color: "#0B132B",
                  borderRadius: "var(--theme-btn-radius)",
                }}
              >
                <span>{data.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {data.secondaryCta && (
                <Link
                  href={data.secondaryCta.href}
                  className="inline-flex items-center gap-2 border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                  style={{ borderRadius: "var(--theme-btn-radius)" }}
                >
                  {data.secondaryCta.label}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
