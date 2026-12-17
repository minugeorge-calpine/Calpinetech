"use client";

import React, { useEffect, useState } from "react";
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

  useEffect(() => {
    if (data.variant !== "engineering" || typeof window === "undefined") return;
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    if (tabParam && data.subTabs?.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [data.variant, data.subTabs]);

  const handleEngineeringTabClick = (tabId: string) => {
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tabId);
      window.history.replaceState({}, "", url.toString());
      window.dispatchEvent(
        new CustomEvent("engineering-tab-change", { detail: tabId })
      );
    }
  };

  if (data.variant === "products") {
    const subtitleLines = data.subtitle.split("\n");
    return (
      <section
        className="products-hero"
        id={data.id}
        style={
          !isDefaultEmerald
            ? {
                background:
                  "linear-gradient(180deg, var(--theme-accent-soft) 0%, var(--theme-bg) 100%)",
              }
            : undefined
        }
      >
        <div className="products-hero-container">
          <h1 className="products-hero-title">
            {data.titleLine1}{" "}
            <span>{data.titleLine2Highlight ?? data.titleHighlight}</span>
          </h1>

          <p className="products-hero-description">
            {subtitleLines.map((line, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br className="products-desktop-break" />}
                {line}
              </React.Fragment>
            ))}
          </p>

          {(data.primaryCta || data.secondaryCta) && (
            <div className="products-hero-actions">
              {data.primaryCta && (
                <Link
                  href={data.primaryCta.href}
                  className="products-btn-primary"
                >
                  {data.primaryCta.label} <span aria-hidden="true">→</span>
                </Link>
              )}
              {data.secondaryCta && (
                <Link
                  href={data.secondaryCta.href}
                  className="products-btn-secondary"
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

  if (data.variant === "labs") {
    return (
      <section
        className="about-calpine-hero"
        id={data.id}
        style={
          !isDefaultEmerald
            ? {
                background:
                  "linear-gradient(180deg, var(--theme-accent-soft) 0%, var(--theme-bg) 100%)",
              }
            : undefined
        }
      >
        <div className="about-calpine-circuit" aria-hidden="true">
          <svg
            viewBox="0 0 440 440"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g stroke="#D6E8D0" strokeWidth="1">
              <path d="M10 0 V70 L320 440" />
              <path d="M65 0 V100 L350 440" />
              <path d="M120 0 V130 L380 440" />
              <path d="M175 0 V160 L410 440" />
              <path d="M230 0 V190 L440 440" />
            </g>
            <g fill="#C8DFC1">
              <circle cx="65" cy="100" r="3" />
              <circle cx="320" cy="350" r="3" />
              <circle cx="350" cy="440" r="3" />
            </g>
          </svg>
        </div>

        <div className="about-calpine-content">
          {data.eyebrow && (
            <span className="about-calpine-eyebrow">{data.eyebrow}</span>
          )}
          <h1>
            {data.titleLine1}{" "}
            <span>{data.titleLine2Highlight ?? data.titleHighlight}</span>
          </h1>
          <p>{data.subtitle}</p>
        </div>
      </section>
    );
  }

  if (data.variant === "engineering") {
    const activeTabObj =
      data.subTabs?.find((t) => t.id === activeTab) ?? data.subTabs?.[0];
    const heroTitle = activeTabObj?.title ?? data.titleLine1;
    const heroDescription = activeTabObj?.description ?? data.subtitle;

    return (
      <section
        className="engineering-hero"
        id={data.id}
        style={
          !isDefaultEmerald
            ? {
                background:
                  "linear-gradient(180deg, var(--theme-accent-soft) 0%, var(--theme-bg) 100%)",
              }
            : undefined
        }
      >
        <div className="engineering-hero-section">
          {data.subTabs && data.subTabs.length > 0 && (
            <div
              className="engineering-tabs"
              role="tablist"
              aria-label="Engineering services"
            >
              {data.subTabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleEngineeringTabClick(tab.id)}
                    className={`engineering-tab ${isSelected ? "active" : ""}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="engineering-hero-content" aria-live="polite">
            <h1 id="engineeringHeroTitle">{heroTitle}</h1>
            <p id="engineeringHeroDescription">{heroDescription}</p>
          </div>
        </div>
      </section>
    );
  }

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
                    onClick={() => handleEngineeringTabClick(tab.id)}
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
