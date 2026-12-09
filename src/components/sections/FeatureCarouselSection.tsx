"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { FeatureCarouselSectionData } from "@/types/content";
import { SafeImage } from "@/components/ui/SafeImage";

export function FeatureCarouselSection({
  data,
}: {
  data: FeatureCarouselSectionData;
}) {
  const [index, setIndex] = useState(0);
  if (!data.slides || data.slides.length === 0) return null;

  const current = data.slides[index] ?? data.slides[0];
  const prev = () =>
    setIndex((i) => (i === 0 ? data.slides.length - 1 : i - 1));
  const next = () =>
    setIndex((i) => (i === data.slides.length - 1 ? 0 : i + 1));

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#D8EDE0] bg-gradient-to-r from-[#E6F5EA] via-[#EDF8F1] to-[#E1F3E7] p-8 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <h2
                className="text-3xl font-normal leading-tight text-[#111827] sm:text-4xl"
                style={{ fontFamily: "var(--theme-heading-font)" }}
              >
                {current.titleLine1}
                <br />
                {current.titleLine2}
              </h2>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-[#4B6358] sm:text-sm">
                {current.description}
              </p>
            </div>
            <div className="flex justify-center md:col-span-6 md:justify-end">
              <SafeImage
                src={current.image}
                alt={current.alt}
                className="h-36 w-auto object-contain"
              />
            </div>
          </div>
        </div>

        {/* Bottom Progress & Controls */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-3 text-[11px] font-medium text-[#4B6358]">
            <span>
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(data.slides.length).padStart(2, "0")}
            </span>
            <div className="h-1 w-20 overflow-hidden rounded-full bg-[#DCEAE0]">
              <div
                className="h-full rounded-full bg-[#0E7A4B] transition-all"
                style={{
                  width: `${((index + 1) / data.slides.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D8EAE0] bg-white text-[#1F2937] hover:border-[#0E7A4B] hover:text-[#0E7A4B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D8EAE0] bg-white text-[#1F2937] hover:border-[#0E7A4B] hover:text-[#0E7A4B]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
