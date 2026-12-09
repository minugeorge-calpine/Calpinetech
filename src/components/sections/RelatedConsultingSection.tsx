"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import type { RelatedConsultingSectionData } from "@/types/content";

export function RelatedConsultingSection({
  data,
}: {
  data: RelatedConsultingSectionData;
}) {
  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {data.banner && (
          <Link
            href={data.banner.href}
            className="group block rounded-3xl border border-[#CFEBF5] bg-[#E8F8FC] p-7 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A] sm:text-base">
                  {data.banner.title}
                </h3>
                <p className="mt-1 text-xs text-[#475569]">
                  {data.banner.subtitle}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0284C7] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {data.banner.tags.map((tag) => (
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

        <div className="mt-16">
          <h2
            className="text-center text-2xl font-normal text-[#111827] sm:text-3xl"
            style={{ fontFamily: "var(--theme-heading-font)" }}
          >
            {data.heading}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {data.cards.map((card) => (
              <Link
                key={card.id}
                href={card.linkHref}
                className="group rounded-2xl border border-[#DCEAE0] bg-white p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#0E7A4B]/40 hover:shadow-sm"
              >
                <h3 className="text-sm font-bold text-[#111827]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                  {card.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E7A4B] group-hover:underline">
                  <span>{card.linkLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
