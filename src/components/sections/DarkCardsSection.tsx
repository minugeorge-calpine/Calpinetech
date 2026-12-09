"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { DarkCardsSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";

export function DarkCardsSection({ data }: { data: DarkCardsSectionData }) {
  const isLeft = data.align === "left";

  return (
    <section
      id={data.id}
      className="relative overflow-hidden bg-[#061816] py-20 text-white"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className={isLeft ? "max-w-2xl" : "mx-auto max-w-2xl text-center"}>
          {data.eyebrow && (
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6BE5C8]">
              {data.eyebrow}
            </p>
          )}
          <h2
            className="text-3xl font-normal leading-tight text-white sm:text-4xl"
            style={{ fontFamily: "var(--theme-heading-font)" }}
          >
            {data.titlePrefix}{" "}
            {data.titleHighlight && (
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #74E39A 0%, #5CD4C8 100%)",
                }}
              >
                {data.titleHighlight}
              </span>
            )}
            {data.titleSuffix && <span> {data.titleSuffix}</span>}
            {data.titleLine2 && (
              <>
                <br />
                <span>{data.titleLine2}</span>
              </>
            )}
          </h2>
          {data.subtitle && (
            <p className="mt-3 text-xs leading-relaxed text-emerald-100/70 sm:text-sm">
              {data.subtitle}
            </p>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {data.cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-col justify-between rounded-2xl border border-emerald-400/15 bg-[#0C241E]/80 p-7 transition-colors hover:border-emerald-400/35"
            >
              <div>
                {card.icon && (
                  <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-[#6BE5C8]">
                    <DynamicIcon name={card.icon} className="h-4 w-4" />
                  </div>
                )}
                {card.number && (
                  <div className="mb-3 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#6BE5C8]" />
                    <span className="text-xs font-mono text-emerald-200/60">
                      {card.number}
                    </span>
                  </div>
                )}
                <h3 className="text-base font-semibold text-white">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-emerald-100/70">
                  {card.description}
                </p>
              </div>

              {card.linkLabel && card.linkHref && (
                <div className="mt-6 pt-2">
                  <Link
                    href={card.linkHref}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7CE5A8] hover:underline"
                  >
                    <span>{card.linkLabel}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
