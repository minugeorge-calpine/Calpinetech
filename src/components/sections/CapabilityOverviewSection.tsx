"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { CapabilityOverviewSectionData } from "@/types/content";
import { SafeImage } from "@/components/ui/SafeImage";
import { useTheme } from "@/components/theme/ThemeProvider";

const TECH_TINTS: Record<string, string> = {
  blue: "bg-[#E3EEFF] text-[#1E40AF]",
  peach: "bg-[#FCE8E4] text-[#9A3412]",
  lavender: "bg-[#ECE2FF] text-[#5B21B6]",
  pink: "bg-[#FFE5EC] text-[#9D174D]",
  apricot: "bg-[#FFECDC] text-[#9A3412]",
  sky: "bg-[#E4F3FF] text-[#075985]",
  green: "bg-[#E2F5E7] text-[#166534]",
};

export function CapabilityOverviewSection({
  data,
}: {
  data: CapabilityOverviewSectionData;
}) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  const [selectedId, setSelectedId] = useState(data.items[0]?.id ?? "");
  const [stepIdx, setStepIdx] = useState(0);

  const activeItem =
    data.items.find((item) => item.id === selectedId) ?? data.items[0];
  if (!activeItem) return null;

  const hasSteps = Boolean(activeItem.steps && activeItem.steps.length > 0);
  const currentStep = hasSteps
    ? activeItem.steps![stepIdx] ?? activeItem.steps![0]
    : null;

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left Column: Heading + Interactive Capability List */}
          <div className="lg:col-span-5">
            <h2
              className="text-3xl font-normal leading-snug text-[#111827] sm:text-4xl"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              {data.headingLine1}
              <br />
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: isDefaultEmerald
                    ? "linear-gradient(90deg, #42B862 0%, #27B1B7 100%)"
                    : "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
                }}
              >
                {data.headingHighlight}
              </span>
            </h2>
            {data.subtitle && (
              <p className="mt-2.5 text-xs text-[#4B5563] sm:text-sm">
                {data.subtitle}
              </p>
            )}

            <div className="mt-8 divide-y divide-[#E2ECE5]">
              {data.items.map((item) => {
                const isSelected = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setStepIdx(0);
                    }}
                    className={`flex w-full items-center justify-between py-3.5 text-left text-sm transition-colors ${
                      isSelected
                        ? "font-semibold text-[#0E7A4B]"
                        : "font-medium text-[#1F2937] hover:text-[#0E7A4B]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isSelected && (
                      <ChevronRight className="h-4 w-4 text-[#0E7A4B]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Showcase Card */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-[#DCEAE0] bg-white p-6 shadow-xs sm:p-7">
              {activeItem.image && (
                <div className="overflow-hidden rounded-2xl">
                  <SafeImage
                    src={activeItem.image}
                    alt={activeItem.imageAlt ?? activeItem.title}
                    className="h-44 w-full object-cover sm:h-52"
                  />
                </div>
              )}

              {/* Optional Interactive 3-Step Tabs (Understand / Assess / Plan) */}
              {hasSteps && activeItem.steps && (
                <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#F3F8F5] p-1">
                  {activeItem.steps.map((step, idx) => {
                    const active = idx === stepIdx;
                    return (
                      <button
                        key={step.label}
                        type="button"
                        onClick={() => setStepIdx(idx)}
                        className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "bg-white font-semibold text-[#0E7A4B] shadow-2xs"
                            : "text-[#4B5563] hover:text-[#111827]"
                        }`}
                      >
                        {step.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-5">
                <h3 className="text-base font-bold text-[#111827] sm:text-lg">
                  {currentStep ? currentStep.title : activeItem.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                  {currentStep
                    ? currentStep.description
                    : activeItem.description}
                </p>

                {activeItem.calloutTitle && activeItem.calloutText && (
                  <div className="mt-4 rounded-xl border border-[#E2EFE6] bg-[#F5FAF7] p-3.5">
                    <p className="text-[11px] font-semibold text-[#0E7A4B]">
                      {activeItem.calloutTitle}
                    </p>
                    <p className="mt-1 text-xs text-[#374151]">
                      {activeItem.calloutText}
                    </p>
                  </div>
                )}

                {activeItem.caseStudyLabel && activeItem.caseStudyHref && (
                  <div className="mt-4">
                    <Link
                      href={activeItem.caseStudyHref}
                      className="text-xs font-semibold text-[#0E7A4B] hover:underline"
                    >
                      {activeItem.caseStudyLabel}
                    </Link>
                  </div>
                )}

                {activeItem.technologies &&
                  activeItem.technologies.length > 0 && (
                    <div className="mt-5 border-t border-[#EDF3EF] pt-4">
                      <p className="mb-2 text-[11px] font-semibold text-[#374151]">
                        Technologies
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeItem.technologies.map((tech) => (
                          <span
                            key={tech.label}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                              TECH_TINTS[tech.tint] ?? TECH_TINTS.blue
                            }`}
                          >
                            {tech.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
