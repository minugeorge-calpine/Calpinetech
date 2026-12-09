"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import type { ClearWayForwardSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";
import { useTheme } from "@/components/theme/ThemeProvider";

const STEP_TINTS = {
  peach: { bg: "#FFF2EB", icon: "#EA580C" },
  blue: { bg: "#EBF3FF", icon: "#2563EB" },
  sky: { bg: "#E8F9F8", icon: "#0891B2" },
  green: { bg: "#EDF9EE", icon: "#16A34A" },
};

export function ClearWayForwardSection({
  data,
}: {
  data: ClearWayForwardSectionData;
}) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            className="text-3xl font-normal text-[#111827] sm:text-4xl"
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
            </span>{" "}
            {data.titleSuffix}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 2x2 Pastel Step Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {data.steps.map((step) => {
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

          {/* Right Checklist Card */}
          <div className="rounded-2xl border border-[#DCEAE0] bg-white p-7 shadow-xs lg:col-span-5">
            <h3 className="text-sm font-bold text-[#111827]">
              {data.takeawaysTitle}
            </h3>
            <ul className="mt-5 space-y-3.5">
              {data.takeaways.map((item) => (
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
  );
}
