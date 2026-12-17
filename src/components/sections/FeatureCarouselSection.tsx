"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { FeatureCarouselSectionData } from "@/types/content";

export function FeatureCarouselSection({
  data,
}: {
  data: FeatureCarouselSectionData;
}) {
  const [current, setCurrent] = useState(0);
  const total = data.slides.length;
  if (total === 0) return null;

  const prev = () => setCurrent((i) => (i - 1 + total) % total);
  const next = () => setCurrent((i) => (i + 1) % total);

  const countText = `${String(current + 1).padStart(2, "0")} / ${String(
    total
  ).padStart(2, "0")}`;
  const fillWidth = `${((current + 1) / total) * 100}%`;

  return (
    <section id={data.id} className="engineering-feature-section">
      <div className="engineering-feature-container">
        <div className="engineering-feature-card">
          {data.slides.map((slide, idx) => {
            const isActive = idx === current;
            return (
              <div
                key={slide.id}
                className={`engineering-feature-slide ${
                  isActive ? "active" : ""
                }`}
                aria-hidden={!isActive}
              >
                <div className="engineering-feature-content">
                  <h2>
                    {slide.titleLine1}
                    <br />
                    {slide.titleLine2}
                  </h2>
                  <p>{slide.description}</p>
                  {slide.ctaLabel && slide.ctaHref && (
                    <Link
                      href={slide.ctaHref}
                      className="btn-primary"
                      style={{ marginTop: "18px" }}
                    >
                      <span>{slide.ctaLabel}</span>
                      <span className="build-arrow">→</span>
                    </Link>
                  )}
                </div>

                <div className="engineering-feature-image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={slide.image} alt={slide.alt} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Carousel Controls */}
        <div className="engineering-feature-controls">
          <div className="engineering-feature-progress">
            <span className="engineering-feature-count">{countText}</span>
            <div className="engineering-feature-track">
              <span
                className="engineering-feature-fill"
                style={{ width: fillWidth }}
              />
            </div>
          </div>

          <div className="engineering-feature-arrows">
            <button
              className="engineering-feature-prev"
              type="button"
              aria-label="Previous slide"
              onClick={prev}
            >
              ←
            </button>

            <button
              className="engineering-feature-next"
              type="button"
              aria-label="Next slide"
              onClick={next}
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
