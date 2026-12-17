"use client";

import React, { useEffect, useState } from "react";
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

const LAB_TAG_CLASSES = ["tag-blue", "tag-peach", "tag-purple", "tag-pink"] as const;
const ENG_TAG_CLASSES = [
  "tag-blue",
  "tag-peach",
  "tag-purple",
  "tag-pink",
  "tag-orange",
  "tag-cyan",
] as const;

export function CapabilityOverviewSection({
  data,
}: {
  data: CapabilityOverviewSectionData;
}) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  const [activeEngTab, setActiveEngTab] = useState<string | null>(null);
  const itemsForView =
    data.variant === "engineering" && activeEngTab && data.tabItems?.[activeEngTab]
      ? data.tabItems[activeEngTab]
      : data.items;

  const [selectedId, setSelectedId] = useState(itemsForView[0]?.id ?? "");
  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (data.variant !== "engineering" || typeof window === "undefined") return;
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    if (tabParam && data.tabItems?.[tabParam]) {
      setActiveEngTab(tabParam);
      setSelectedId(data.tabItems[tabParam][0]?.id ?? "");
      setStepIdx(0);
    }
    const handler = (event: Event) => {
      const tabId = (event as CustomEvent<string>).detail;
      if (tabId && data.tabItems?.[tabId]) {
        setActiveEngTab(tabId);
        setSelectedId(data.tabItems[tabId][0]?.id ?? "");
        setStepIdx(0);
      }
    };
    window.addEventListener("engineering-tab-change", handler);
    return () => window.removeEventListener("engineering-tab-change", handler);
  }, [data.variant, data.tabItems]);

  useEffect(() => {
    if (data.variant !== "labs" || paused || data.items.length <= 1) return;
    const timer = setInterval(() => {
      setSelectedId((prev) => {
        const idx = data.items.findIndex((i) => i.id === prev);
        const nextIdx = (idx + 1) % data.items.length;
        return data.items[nextIdx]?.id ?? prev;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [data.variant, data.items, paused]);

  const activeItem =
    itemsForView.find((item) => item.id === selectedId) ?? itemsForView[0];
  if (!activeItem) return null;

  if (data.variant === "labs") {
    return (
      <section
        id={data.id}
        className="lab-innovation"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="lab-innovation-container">
          {/* Left: Heading and tabs */}
          <div className="lab-innovation-left">
            <h2>
              {data.headingLine1}
              <br />
              <span>{data.headingHighlight}</span>
            </h2>

            <div className="lab-tabs" role="tablist" aria-label="Lab innovation areas">
              {data.items.map((item, idx) => {
                const isSelected = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    data-tab={idx}
                    onClick={() => setSelectedId(item.id)}
                    className={`lab-tab ${isSelected ? "active" : ""}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Content card */}
          <div className="lab-content-card" role="tabpanel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="lab-content-image"
              src={activeItem.image || "/assets/image/lab-section.png"}
              alt={activeItem.imageAlt || activeItem.title}
            />

            <div className="lab-content-body">
              <h3 className="lab-content-title">{activeItem.title}</h3>
              <p className="lab-content-description">{activeItem.description}</p>

              {activeItem.technologies && activeItem.technologies.length > 0 && (
                <div className="lab-technology">
                  <h4>Technologies</h4>
                  <div className="lab-tags">
                    {activeItem.technologies.map((tech, i) => (
                      <span
                        key={tech.label}
                        className={`lab-tag ${LAB_TAG_CLASSES[i % LAB_TAG_CLASSES.length]}`}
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
      </section>
    );
  }

  if (data.variant === "engineering") {
    const steps = activeItem.steps ?? [];
    const activeStep = steps[stepIdx] ?? steps[0];
    const displayTitle = activeStep?.title ?? activeItem.title;
    const displayDescription = activeStep?.description ?? activeItem.description;
    const displayTags =
      activeStep?.tags ??
      (activeItem.technologies ?? []).map((t) => t.label);

    return (
      <section id={data.id} className="capability-section">
        <div className="capability-container">
          {/* LEFT: CAPABILITY LIST */}
          <div className="capability-left">
            <h2>
              {data.headingLine1} <br />
              <span>{data.headingHighlight}</span>
            </h2>
            <div className="capability-list">
              {itemsForView.map((item, idx) => {
                const isSelected = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-capability={idx}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedId(item.id);
                      setStepIdx(0);
                    }}
                    className={`capability-item ${isSelected ? "active" : ""}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: DYNAMIC CONTENT CARD */}
          <div className="capability-card" id="capabilityCard">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="capability-image"
              id="capabilityImage"
              src={activeItem.image || "/assets/image/cloude-img.png"}
              alt={activeItem.imageAlt || activeItem.label}
            />

            {/* INNER TABS */}
            {steps.length > 0 && (
              <div className="capability-tabs" role="tablist">
                {steps.map((st, idx) => {
                  const isStepActive = idx === stepIdx;
                  return (
                    <button
                      key={st.label}
                      type="button"
                      role="tab"
                      aria-selected={isStepActive}
                      data-step={idx}
                      onClick={() => setStepIdx(idx)}
                      className={`capability-tab ${isStepActive ? "active" : ""}`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="capability-details" id="capabilityDetails">
              <h3 id="capabilityTitle">{displayTitle}</h3>
              <p id="capabilityDescription">{displayDescription}</p>
              {activeItem.caseStudyLabel && activeItem.caseStudyHref && (
                <Link href={activeItem.caseStudyHref}>
                  {activeItem.caseStudyLabel}
                </Link>
              )}
              {displayTags.length > 0 && (
                <div className="capability-technologies">
                  <h4>Technologies</h4>
                  <div className="technology-tags" id="technologyTags">
                    {displayTags.map((tag, i) => (
                      <span
                        key={tag}
                        className={`tag ${ENG_TAG_CLASSES[i % ENG_TAG_CLASSES.length]}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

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
