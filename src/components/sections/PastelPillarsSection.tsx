"use client";

import React from "react";
import type { PastelPillarsSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";
import { useTheme } from "@/components/theme/ThemeProvider";

const PILLAR_TINTS = {
  peach: { bg: "#FDE2DC", icon: "#DC2626" },
  blue: { bg: "#DDF0FA", icon: "#0284C7" },
  green: { bg: "#E0F7DA", icon: "#16A34A" },
  yellow: { bg: "#FBF7C2", icon: "#CA8A04" },
};

export function PastelPillarsSection({
  data,
}: {
  data: PastelPillarsSectionData;
}) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <h2
            className="text-2xl font-normal text-[#111827] sm:text-3xl"
            style={{ fontFamily: "var(--theme-heading-font)" }}
          >
            {data.titlePrefix}{" "}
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
          </h2>
          <p className="mt-1.5 text-xs text-[#4B5563] sm:text-sm">
            {data.subtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((item) => {
            const tint = PILLAR_TINTS[item.tint] ?? PILLAR_TINTS.green;
            return (
              <div
                key={item.id}
                className="relative overflow-hidden rounded-2xl p-6"
                style={{ backgroundColor: tint.bg }}
              >
                <div style={{ color: tint.icon }}>
                  <DynamicIcon name={item.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#374151]">
                  {item.description}
                </p>
                {/* Subtle folded-corner accent */}
                <span
                  className="pointer-events-none absolute bottom-0 right-0 h-7 w-7 rounded-tl-xl bg-white/55"
                  aria-hidden="true"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
