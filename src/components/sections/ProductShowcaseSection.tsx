"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ProductShowcaseSectionData } from "@/types/content";

export function ProductShowcaseSection({
  data,
}: {
  data: ProductShowcaseSectionData;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!data.items || data.items.length === 0) return null;

  const total = data.items.length;
  const handlePrev = () =>
    setActiveIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  const handleNext = () =>
    setActiveIndex((prev) => (prev === total - 1 ? 0 : prev + 1));

  return (
    <section id={data.id} className="products-section" aria-label="Our products">
      <div className="products-layout">
        <aside className="intro">
          <h2>
            {data.titlePrefix}{" "}
            <span className="gradient">{data.titleHighlight}</span>
          </h2>
          <p>{data.subtitle}</p>

          <div className="product-tabs" id="tabs">
            {data.items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`product-tab ${idx === activeIndex ? "active" : ""}`}
                onClick={() => setActiveIndex(idx)}
              >
                {item.name}
              </button>
            ))}
          </div>
        </aside>

        <div className="carousel" aria-live="polite">
          <div className="arrows">
            <button
              className="arrow prev"
              type="button"
              onClick={handlePrev}
              aria-label="Previous product"
            >
              <svg viewBox="0 0 24 24">
                <path d="M15 5L8 12L15 19" />
                <path d="M8 12H20" />
              </svg>
            </button>
            <button
              className="arrow next"
              type="button"
              onClick={handleNext}
              aria-label="Next product"
            >
              <svg viewBox="0 0 24 24">
                <path d="M9 5L16 12L9 19" />
                <path d="M4 12H16" />
              </svg>
            </button>
          </div>

          <div
            className="track"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {data.items.map((p) => (
              <article key={p.id} className="slide">
                <div className="product-card">
                  <div className="card-content">
                    <div className="status">
                      <span className="status-dot" />
                      {p.eyebrow}
                    </div>

                    <h3 className="product-title">{p.name}</h3>

                    <div className="product-subtitle">
                      <span>{p.subtitle}</span>
                    </div>

                    <p className="product-description">
                      <span>{p.description}</span>
                    </p>

                    <div className="tags">
                      {p.tags.map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {p.ctaHref.startsWith("http") ? (
                      <a
                        className="visit btn-primary"
                        href={p.ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {p.ctaLabel}
                      </a>
                    ) : (
                      <Link className="visit btn-primary" href={p.ctaHref}>
                        {p.ctaLabel}
                      </Link>
                    )}
                  </div>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="product-visual"
                    src={p.image}
                    alt={p.alt}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = "1";
                        img.src = "/images/product-infrate.svg";
                      }
                    }}
                  />

                  <div className="visual-overlay" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
