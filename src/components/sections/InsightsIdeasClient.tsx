"use client";

import React, { useState } from "react";
import type { IdeaArticleCard, SplitHeading } from "@/types/insights";

interface InsightsIdeasClientProps {
  heading: SplitHeading;
  subtitle: string;
  filters: { id: string; label: string }[];
  articles: IdeaArticleCard[];
}

export function InsightsIdeasClient({
  heading,
  subtitle,
  filters,
  articles,
}: InsightsIdeasClientProps) {
  const [activeFilter, setActiveFilter] = useState("all");

  const visibleArticles =
    activeFilter === "all"
      ? articles
      : articles.filter((a) => a.filterCategory === activeFilter);

  return (
    <section className="ideas-section" id="ideas-exploring">
      <div className="ideas-container">
        <div className="ideas-header">
          <h2>
            {heading.before}
            {heading.highlight ? <span>{heading.highlight}</span> : null}
            {heading.after || null}
          </h2>
          <p>{subtitle}</p>
        </div>

        <div className="ideas-filters">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`ideas-filter ${activeFilter === f.id ? "active" : ""}`}
              data-filter={f.id}
              onClick={() => setActiveFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="ideas-grid">
          {visibleArticles.map((article) => (
            <article
              key={article.id || article.title}
              className="ideas-card"
              data-category={article.filterCategory || "all"}
            >
              <div className="ideas-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={article.image} alt={article.imageAlt} />
                <span className="ideas-badge">{article.badge}</span>
              </div>
              <div className="ideas-card-content">
                <div className="ideas-meta">
                  <span>{article.category}</span>
                  <small>{article.readTime}</small>
                </div>
                <h3>{article.title}</h3>
                <p>{article.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
