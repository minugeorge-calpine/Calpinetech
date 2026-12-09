"use client";

import React from "react";
import type { LabsBannerSectionData } from "@/types/content";

export function LabsBannerSection({ data }: { data: LabsBannerSectionData }) {
  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#D8EDE0] bg-[#EAF7EE] px-8 py-10 sm:px-12">
          {/* Playful Pastel Corner Accents (matching reference Labs banner) */}
          <span
            className="pointer-events-none absolute -left-4 -top-4 h-14 w-14 rounded-2xl bg-[#FBC2C2]/70"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -bottom-4 left-12 h-8 w-28 rounded-full bg-[#C7DFF9]/75"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-md">
              <h2
                className="text-2xl font-normal text-[#111827] sm:text-3xl"
                style={{ fontFamily: "var(--theme-heading-font)" }}
              >
                {data.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#4B6358] sm:text-sm">
                {data.description}
              </p>
            </div>

            {/* CALPINE + Colorful L A B S Tiles */}
            <div className="flex flex-col items-center">
              <span className="text-2xl font-extrabold tracking-[0.06em] text-[#4CAF50] sm:text-3xl">
                {data.brandPrefix}
              </span>
              <div className="mt-1.5 flex items-center gap-1.5">
                {data.tileLetters.map((tile) => (
                  <span
                    key={tile.letter}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-extrabold text-white shadow-sm sm:h-11 sm:w-11"
                    style={{ backgroundColor: tile.bg }}
                  >
                    {tile.letter}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
