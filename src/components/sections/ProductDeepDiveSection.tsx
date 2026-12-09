"use client";

import React, { useState } from "react";
import type { ProductDeepDiveSectionData } from "@/types/content";
import { SafeImage } from "@/components/ui/SafeImage";
import { useTheme } from "@/components/theme/ThemeProvider";

export function ProductDeepDiveSection({
  data,
}: {
  data: ProductDeepDiveSectionData;
}) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  const [productIdx, setProductIdx] = useState(0);
  const [tabIdx, setTabIdx] = useState(0);

  const product = data.items[productIdx] ?? data.items[0];
  if (!product) return null;

  const activeTab = product.tabs[tabIdx] ?? product.tabs[0];

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Heading + Subtitle */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2
            className="text-3xl font-normal leading-tight text-[#111827] sm:text-4xl"
            style={{ fontFamily: "var(--theme-heading-font)" }}
          >
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: isDefaultEmerald
                  ? "linear-gradient(90deg, #42B862 0%, #27B1B7 100%)"
                  : "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
              }}
            >
              {data.titleHighlight}
            </span>{" "}
            {data.titleRest}
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-[#4B5563] sm:text-sm">
            {data.subtitle}
          </p>
        </div>

        {/* Product Selector Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {data.items.map((item, idx) => {
            const selected = idx === productIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setProductIdx(idx);
                  setTabIdx(0);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  selected
                    ? "bg-[#D9F2DC] text-[#0E5E38]"
                    : "border border-[#DCEAE0] bg-white text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Deep Dive */}
        <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left Product Story */}
          <div className="lg:col-span-4">
            <div className="text-3xl font-light text-[#CBD5E1]">
              {product.number}
            </div>
            <h3
              className="mt-1 text-3xl font-normal text-[#111827]"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              {product.name}
            </h3>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-[#0E7A4B]">
              {product.eyebrow}
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
              {product.summary}
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-[#DCEAE0] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#374151]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right Interactive Product Card */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-[#DCEAE0] bg-white p-6 shadow-xs">
              <div className="overflow-hidden rounded-2xl">
                <SafeImage
                  src={product.image}
                  alt={product.alt}
                  className="h-52 w-full object-cover sm:h-60"
                />
              </div>

              {/* 4 Sub-Tabs: Overview / Features / Use Cases / Results */}
              <div className="mt-5 grid grid-cols-4 border-b border-[#E5EFE9]">
                {product.tabs.map((tab, idx) => {
                  const active = idx === tabIdx;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTabIdx(idx)}
                      className={`border-b-2 pb-2.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-[#0E7A4B] font-semibold text-[#0E7A4B]"
                          : "border-transparent text-[#6B7280] hover:text-[#111827]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeTab && (
                <div className="mt-5">
                  <h4 className="text-sm font-bold text-[#111827]">
                    {activeTab.heading}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                    {activeTab.body}
                  </p>
                </div>
              )}

              {/* 3 Green KPI Stat Boxes */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {product.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-[#E5EFE9] bg-[#F7FBF8] p-3.5"
                  >
                    <div className="text-lg font-bold text-[#16A34A]">
                      {metric.value}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#4B5563]">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
