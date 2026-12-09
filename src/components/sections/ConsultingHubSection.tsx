"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  CheckCircle2,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";
import type { ConsultingHubSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";
import { SafeImage } from "@/components/ui/SafeImage";
import { useTheme } from "@/components/theme/ThemeProvider";

const STEP_TINTS = {
  peach: { bg: "#FFF2EB", icon: "#EA580C" },
  blue: { bg: "#EBF3FF", icon: "#2563EB" },
  sky: { bg: "#E8F9F8", icon: "#0891B2" },
  green: { bg: "#EDF9EE", icon: "#16A34A" },
};

export function ConsultingHubSection({
  data,
}: {
  data: ConsultingHubSectionData;
}) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  const [activeTabId, setActiveTabId] = useState(data.tabs[0]?.id ?? "");
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);

  // Sync with ?tab=... query parameter on mount / navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam && data.tabs.some((t) => t.id === tabParam)) {
      setActiveTabId(tabParam);
      setActiveServiceIdx(0);
    }
  }, [data.tabs]);

  const activeTab =
    data.tabs.find((t) => t.id === activeTabId) ?? data.tabs[0];
  if (!activeTab) return null;

  const activeService =
    activeTab.services[activeServiceIdx] ?? activeTab.services[0];

  const switchTab = (nextTabId: string) => {
    setActiveTabId(nextTabId);
    setActiveServiceIdx(0);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTabId);
      window.history.replaceState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div id={data.id}>
      {/* 1. Light Emerald Glow Hero + Practice Pill Tabs */}
      <section
        className="relative overflow-hidden pb-14 pt-32 sm:pb-18 sm:pt-36"
        style={{
          background: isDefaultEmerald
            ? "radial-gradient(ellipse 80% 55% at 50% 0%, #CFF1D9 0%, #E9F7EE 45%, #F5FAF6 100%)"
            : "linear-gradient(180deg, var(--theme-accent-soft) 0%, var(--theme-bg) 100%)",
        }}
      >
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-10 flex justify-center">
            <div
              role="tablist"
              aria-label="Consulting Practices"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#DCEEE2] bg-white/90 p-1.5 shadow-xs backdrop-blur-sm"
            >
              {data.tabs.map((tab) => {
                const selected = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => switchTab(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                      selected
                        ? "bg-[#E2F5E7] font-semibold text-[#0E7A4B]"
                        : "text-[#4B5563] hover:text-[#111827]"
                    }`}
                  >
                    {tab.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <h1
            className="text-4xl font-normal leading-[1.15] tracking-tight text-[#111827] sm:text-5xl lg:text-[54px]"
            style={{ fontFamily: "var(--theme-heading-font)" }}
          >
            <span>{activeTab.hero.titlePrefix} </span>
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: isDefaultEmerald
                  ? "linear-gradient(90deg, #42B862 0%, #27B1B7 100%)"
                  : "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
              }}
            >
              {activeTab.hero.titleHighlight}
            </span>
            {activeTab.hero.titleSuffix && (
              <span> {activeTab.hero.titleSuffix}</span>
            )}
            {activeTab.hero.titleLine2 && (
              <>
                <br />
                <span>{activeTab.hero.titleLine2}</span>
              </>
            )}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {activeTab.hero.description}
          </p>
        </div>
      </section>

      {/* 2. Three Key Benefits */}
      <section className="bg-[var(--theme-bg)] py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {activeTab.benefits.map((benefit) => (
              <div key={benefit.id} className="flex flex-col items-start">
                <div
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-xs"
                  style={{ color: benefit.iconColor }}
                >
                  <DynamicIcon name={benefit.icon} className="h-4 w-4" />
                </div>
                <h2 className="mt-4 text-sm font-bold text-[#111827]">
                  {benefit.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Consulting Services Overview */}
      <section className="bg-[var(--theme-bg)] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Left List */}
            <div className="lg:col-span-5">
              <h2
                className="text-3xl font-normal leading-snug text-[#111827] sm:text-4xl"
                style={{ fontFamily: "var(--theme-heading-font)" }}
              >
                {activeTab.servicesHeadingLine1}
                <br />
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: isDefaultEmerald
                      ? "linear-gradient(90deg, #42B862 0%, #27B1B7 100%)"
                      : "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
                  }}
                >
                  {activeTab.servicesHeadingHighlight}
                </span>
              </h2>
              <p className="mt-2.5 text-xs text-[#4B5563] sm:text-sm">
                {activeTab.servicesSubtitle}
              </p>

              <div className="mt-8 divide-y divide-[#E2ECE5]">
                {activeTab.services.map((svc, idx) => {
                  const selected = idx === activeServiceIdx;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setActiveServiceIdx(idx)}
                      className={`flex w-full items-center justify-between py-3.5 text-left text-sm transition-colors ${
                        selected
                          ? "font-semibold text-[#0E7A4B]"
                          : "font-medium text-[#1F2937] hover:text-[#0E7A4B]"
                      }`}
                    >
                      <span>
                        <span className="mr-2 font-mono text-xs opacity-60">
                          {svc.number}
                        </span>
                        {svc.title}
                      </span>
                      {selected && (
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#0E7A4B]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Detail Card */}
            {activeService && (
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-3xl border border-[#DCEAE0] bg-white p-6 shadow-xs sm:p-7">
                  <div className="overflow-hidden rounded-2xl">
                    <SafeImage
                      src={activeService.image}
                      alt={activeService.imageAlt}
                      className="h-44 w-full object-cover sm:h-52"
                    />
                  </div>

                  <div className="mt-6 space-y-4">
                    {activeService.steps.map((step) => (
                      <div key={step.heading}>
                        <h3 className="text-xs font-bold text-[#111827] sm:text-sm">
                          {step.heading}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-xl border border-[#E2EFE6] bg-[#F5FAF7] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0E7A4B]">
                      What You Take Away
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#1F2937] sm:text-sm">
                      {activeService.takeaway}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Dark Industry Applications Band */}
      <section className="relative overflow-hidden bg-[#061816] py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              className="text-3xl font-normal leading-tight text-white sm:text-4xl"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              {activeTab.industries.titlePrefix}{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #74E39A 0%, #5CD4C8 100%)",
                }}
              >
                {activeTab.industries.titleHighlight}
              </span>{" "}
              {activeTab.industries.titleSuffix}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {activeTab.industries.cards.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-400/15 bg-[#0C241E]/80 p-7 transition-colors hover:border-emerald-400/35"
              >
                <div>
                  <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-[#6BE5C8]">
                    <DynamicIcon name={card.icon} className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-semibold text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-emerald-100/75">
                    {card.description}
                  </p>
                </div>
                <div className="mt-6 pt-2">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7CE5A8] hover:underline"
                  >
                    <span>View Case Study</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Process Roadmap + What You'll Take Away */}
      <section className="bg-[var(--theme-bg)] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2
              className="text-3xl font-normal text-[#111827] sm:text-4xl"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              {activeTab.process.titlePrefix}{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: isDefaultEmerald
                    ? "linear-gradient(90deg, #42B862 0%, #27B1B7 100%)"
                    : "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
                }}
              >
                {activeTab.process.titleHighlight}
              </span>
              {activeTab.process.titleSuffix && (
                <span> {activeTab.process.titleSuffix}</span>
              )}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {activeTab.process.steps.map((step) => {
                const tint = STEP_TINTS[step.tint] ?? STEP_TINTS.green;
                return (
                  <div
                    key={step.id}
                    className="rounded-2xl p-6"
                    style={{ backgroundColor: tint.bg }}
                  >
                    <div style={{ color: tint.icon }}>
                      <DynamicIcon name={step.icon} className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-[#111827]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-[#DCEAE0] bg-white p-7 shadow-xs lg:col-span-5">
              <h3 className="text-sm font-bold text-[#111827]">
                {activeTab.process.takeawaysTitle}
              </h3>
              <ul className="mt-5 space-y-3.5">
                {activeTab.process.takeaways.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs text-[#374151] sm:text-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#42B862]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Hardware Consulting Banner + Related Consulting */}
      <section className="bg-[var(--theme-bg)] py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {data.hardwareBanner && (
            <Link
              href={data.hardwareBanner.href}
              className="group block rounded-3xl border border-[#CFEBF5] bg-[#E8F8FC] p-7 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A] sm:text-base">
                    {data.hardwareBanner.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#475569]">
                    {data.hardwareBanner.subtitle}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0284C7] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {data.hardwareBanner.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#BDE4F2] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#1E3A5F]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          )}

          <div className="mt-14">
            <h2
              className="text-center text-2xl font-normal text-[#111827] sm:text-3xl"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              Related Consulting
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {activeTab.relatedTabs.map((rel) => (
                <button
                  key={rel.tabId}
                  type="button"
                  onClick={() => switchTab(rel.tabId)}
                  className="group rounded-2xl border border-[#DCEAE0] bg-white p-6 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#0E7A4B]/40 hover:shadow-sm"
                >
                  <h3 className="text-sm font-bold text-[#111827]">
                    {rel.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                    {rel.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E7A4B] group-hover:underline">
                    <span>{rel.linkLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
