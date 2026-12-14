"use client";

import React, { useState } from "react";
import type { TechExpertiseSectionData } from "@/types/content";

const CARD_THEMES = [
  { className: "purple", stroke: "#7C3AED" },
  { className: "blue", stroke: "#0284C7" },
  { className: "orange", stroke: "#D97706" },
  { className: "green", stroke: "#059669" },
  { className: "indigo", stroke: "#4F46E5" },
  { className: "pink", stroke: "#E11D48" },
] as const;

function CardIcon({ index, stroke }: { index: number; stroke: string }) {
  switch (index % 6) {
    case 0:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M14 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0" />
          <path d="M14 4a2 2 0 1 0 -4 0a2 2 0 0 0 4 0" />
          <path d="M6 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0" />
          <path d="M22 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0" />
          <path d="M13.5 5.5l5 5" />
          <path d="M5.5 13.5l5 5" />
          <path d="M13.5 18.5l5 -5" />
          <path d="M10.5 5.5l-5 5" />
        </svg>
      );
    case 1:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
          <path d="M7 10l6 0" />
          <path d="M10 7l0 6" />
          <path d="M21 21l-6 -6" />
        </svg>
      );
    case 2:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M9.183 6.117a6 6 0 1 0 4.511 3.986" />
          <path d="M14.813 17.883a6 6 0 1 0 -4.496 -3.954" />
        </svg>
      );
    case 3:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M12 6l0 -3" />
          <path d="M16.25 7.75l2.15 -2.15" />
          <path d="M18 12l3 0" />
          <path d="M16.25 16.25l2.15 2.15" />
          <path d="M12 18l0 3" />
          <path d="M7.75 16.25l-2.15 2.15" />
          <path d="M6 12l-3 0" />
          <path d="M7.75 7.75l-2.15 -2.15" />
        </svg>
      );
    case 4:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M12 15h-6.5a2.5 2.5 0 1 1 0 -5h.5" />
          <path d="M15 12v6.5a2.5 2.5 0 1 1 -5 0v-.5" />
          <path d="M12 9h6.5a2.5 2.5 0 1 1 0 5h-.5" />
          <path d="M9 12v-6.5a2.5 2.5 0 0 1 5 0v.5" />
        </svg>
      );
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M6 6a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2l0 -4" />
          <path d="M12 2v2" />
          <path d="M9 12v9" />
          <path d="M15 12v9" />
          <path d="M5 16l4 -2" />
          <path d="M15 14l4 2" />
          <path d="M9 18h6" />
          <path d="M10 8v.01" />
          <path d="M14 8v.01" />
        </svg>
      );
  }
}

function TechLogo({
  iconImage,
  logoSlug,
  name,
  index,
  stroke,
}: {
  iconImage?: string;
  logoSlug?: string;
  name: string;
  index: number;
  stroke: string;
}) {
  const [failed, setFailed] = useState(false);

  const src = iconImage || (logoSlug ? `https://cdn.simpleicons.org/${logoSlug}` : "");

  if (!src || failed) {
    return <CardIcon index={index} stroke={stroke} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${name} logo`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function TechExpertiseSection({
  data,
}: {
  data: TechExpertiseSectionData;
}) {
  const [activeCatId, setActiveCatId] = useState(
    data.categories[0]?.id ?? ""
  );

  const activeCategory =
    data.categories.find((c) => c.id === activeCatId) ?? data.categories[0];

  if (!activeCategory) return null;

  if (data.variant === "intelligence") {
    return (
      <section id={data.id} className="intelligence-section">
        <div className="intelligence-container">
          <h2 className="intelligence-heading">
            {data.titlePrefix && `${data.titlePrefix} `}
            <span>{data.titleHighlight}</span>
            {data.titleSuffix && ` ${data.titleSuffix}`}
          </h2>

          <div className="intelligence-content">
            {/* Left Tabs */}
            <div
              className="intelligence-tabs"
              role="tablist"
              aria-label="Intelligence categories"
            >
              {data.categories.map((cat) => {
                const isSelected = cat.id === activeCategory.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    data-tab={cat.id}
                    onClick={() => setActiveCatId(cat.id)}
                    className={`intelligence-tab ${isSelected ? "active" : ""}`}
                  >
                    <span className="tab-dot" />
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Right Panel */}
            <div className="intelligence-panel" role="tabpanel">
              <h3 className="intelligence-panel-title">
                {activeCategory.panelTitle ?? activeCategory.label}
              </h3>

              <div
                className="intelligence-cards"
                id="intelligenceCards"
                key={activeCategory.id}
              >
                {activeCategory.technologies.map((tech, index) => {
                  const theme = CARD_THEMES[index % CARD_THEMES.length];
                  return (
                    <div
                      key={`${activeCategory.id}-${tech.name}`}
                      className={`intelligence-card ${theme.className}`}
                    >
                      <div className="intelligence-icon">
                        <CardIcon index={index} stroke={theme.stroke} />
                      </div>
                      <h4>{tech.name}</h4>
                      {tech.shortCode && <p>{tech.shortCode}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={data.id}
      className="technology-section technology-expertise"
      aria-labelledby="technology-title"
    >
      <div className="technology-heading">
        <h1 id="technology-title">
          {data.titlePrefix} <span>{data.titleHighlight}</span>
        </h1>
        <p className="whitespace-pre-line">{data.subtitle}</p>
      </div>

      <div className="tech-expertise-container">
        <div className="tech-expertise-layout">
          {/* LEFT TABS */}
          <div
            className="tech-expertise-tabs"
            role="tablist"
            aria-label="Technology categories"
          >
            {data.categories.map((cat) => {
              const isSelected = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-tech-tab={cat.id}
                  onClick={() => setActiveCatId(cat.id)}
                  className={`tech-expertise-tab ${isSelected ? "active" : ""}`}
                >
                  <span className="tech-expertise-dot" />
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* RIGHT CONTENT PANEL */}
          <div className="tech-expertise-panel" role="tabpanel">
            <div className="tech-expertise-panel-header">
              <h3 className="tech-expertise-panel-title">
                {activeCategory.panelTitle ?? activeCategory.label}
              </h3>
            </div>

            <div
              className="tech-expertise-grid tech-expertise-animate"
              id="techExpertiseGrid"
              key={activeCategory.id}
            >
              {activeCategory.technologies.map((tech, index) => {
                const theme = CARD_THEMES[index % CARD_THEMES.length];
                return (
                  <div
                    key={`${activeCategory.id}-${tech.name}`}
                    className={`tech-expertise-card tech-expertise-${theme.className}`}
                  >
                    <div className="tech-expertise-icon">
                      <TechLogo
                        iconImage={tech.iconImage}
                        logoSlug={tech.logoSlug}
                        name={tech.name}
                        index={index}
                        stroke={theme.stroke}
                      />
                    </div>
                    <h4>{tech.name}</h4>
                    {tech.shortCode && <p>{tech.shortCode}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
