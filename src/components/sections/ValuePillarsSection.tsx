"use client";

import React from "react";
import type { ValuePillarsSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";

export function ValuePillarsSection({
  data,
}: {
  data: ValuePillarsSectionData;
}) {
  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {data.items.map((item) => (
            <div key={item.id} className="flex flex-col items-start">
              <div
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-xs"
                style={{ color: item.iconColor }}
              >
                <DynamicIcon name={item.icon} className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-[#111827]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
