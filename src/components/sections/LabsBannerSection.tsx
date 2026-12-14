"use client";

import React from "react";
import type { LabsBannerSectionData } from "@/types/content";

export function LabsBannerSection({ data }: { data: LabsBannerSectionData }) {
  const descLines = data.description.split("\n");

  return (
    <section id={data.id} className="labs-intro-section">
      <div className="labs-intro-banner">
        {/* Decorative Shapes */}
        <div className="labs-decor labs-decor-top" />
        <div className="labs-decor labs-decor-bottom" />

        {/* Left Content */}
        <div className="labs-intro-content">
          <h2>{data.title}</h2>
          <p>
            {descLines.map((line, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br className="desktop-break" />}
                {line}
              </React.Fragment>
            ))}
          </p>
        </div>

        {/* Divider */}
        <div className="labs-intro-divider" />

        {/* Right Logo */}
        <div className="labs-intro-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.logoImage || "/assets/image/calpine-labs.png"}
            alt="Calpine Labs"
          />
        </div>
      </div>
    </section>
  );
}
