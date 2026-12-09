"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LightHeroSectionData } from "@/types/content";
import { useTheme } from "@/components/theme/ThemeProvider";

export function LightHeroSection({ data }: { data: LightHeroSectionData }) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  const initialTab =
    data.subTabs?.find((t) => t.active)?.id ?? data.subTabs?.[0]?.id ?? "";
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <section
      id={data.id}
      className="relative overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-36"
      style={{
        background: isDefaultEmerald
          ? "radial-gradient(ellipse 80% 55% at 50% 0%, #CFF1D9 0%, #E9F7EE 45%, #F5FAF6 100%)"
          : "linear-gradient(180deg, var(--theme-accent-soft) 0%, var(--theme-bg) 100%)",
      }}
    >
      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        {/* Optional Sub-Tab Pill Bar (Engineering & Consulting) */}
        {data.subTabs && data.subTabs.length > 0 && (
          <div className="mb-10 flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#DCEEE2] bg-white/90 p-1.5 shadow-xs backdrop-blur-sm">
              {data.subTabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      isSelected
                        ? "bg-[#E2F5E7] font-semibold text-[#0E7A4B]"
                        : "text-[#4B5563] hover:text-[#111827]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {data.eyebrow && (
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0E7A4B]">
            {data.eyebrow}
          </p>
        )}

        <h1
          className="text-4xl font-normal leading-[1.15] tracking-tight text-[#111827] sm:text-5xl lg:text-[54px]"
          style={{ fontFamily: "var(--theme-heading-font)" }}
        >
          <span>{data.titleLine1}</span>
          {data.titleHighlight && (
            <>
              {" "}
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
            </>
          )}
          {data.titleSuffix && <span> {data.titleSuffix}</span>}

          {(data.titleLine2 || data.titleLine2Highlight) && (
            <>
              <br />
              {data.titleLine2 && <span>{data.titleLine2}</span>}
              {data.titleLine2Highlight && (
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: isDefaultEmerald
                      ? "linear-gradient(90deg, #42B862 0%, #27B1B7 100%)"
                      : "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
                  }}
                >
                  {data.titleLine2Highlight}
                </span>
              )}
            </>
          )}
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
          {data.subtitle}
        </p>

        {(data.primaryCta || data.secondaryCta) && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {data.primaryCta && (
              <Link
                href={data.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 sm:text-sm"
                style={{
                  background: isDefaultEmerald
                    ? "linear-gradient(90deg, #74C64E 0%, #34B7B2 100%)"
                    : "var(--theme-primary)",
                }}
              >
                <span>{data.primaryCta.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {data.secondaryCta && (
              <Link
                href={data.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-full border border-[#D8EAE0] bg-white px-6 py-2.5 text-xs font-semibold text-[#1F2937] shadow-xs transition-colors hover:bg-[#F5FAF6] sm:text-sm"
              >
                {data.secondaryCta.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
