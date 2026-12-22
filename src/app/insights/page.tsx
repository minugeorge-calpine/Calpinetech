import Link from "next/link";
import type { Metadata } from "next";
import { getInsightsContent } from "@/lib/content-loader";
import { InsightsIdeasClient } from "@/components/sections/InsightsIdeasClient";

export function generateMetadata(): Metadata {
  const data = getInsightsContent();
  return {
    title: data?.hub.metaTitle ?? "Insights & Perspectives | Calpine Technologies",
    description:
      data?.hub.metaDescription ??
      "Explore ideas, technologies, and strategies shaping tomorrow.",
  };
}

export default function InsightsPage() {
  const data = getInsightsContent();
  if (!data) return null;

  const { hub } = data;

  return (
    <>
      {/* Hero Section */}
      <section className="about-calpine-hero">
        <div className="about-calpine-circuit" aria-hidden="true">
          <svg
            viewBox="0 0 440 440"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g stroke="#D6E8D0" strokeWidth="1">
              <path d="M10 0 V70 L320 440" />
              <path d="M65 0 V100 L350 440" />
              <path d="M120 0 V130 L380 440" />
              <path d="M175 0 V160 L410 440" />
              <path d="M230 0 V190 L440 440" />
            </g>
            <g fill="#C8DFC1">
              <circle cx="65" cy="100" r="3" />
              <circle cx="320" cy="350" r="3" />
              <circle cx="350" cy="440" r="3" />
            </g>
          </svg>
        </div>

        <div className="about-calpine-content">
          <span className="about-calpine-eyebrow">{hub.hero.eyebrow}</span>

          <h1>
            {hub.hero.heading.before}
            {hub.hero.heading.highlight ? (
              <span>{hub.hero.heading.highlight}</span>
            ) : null}
          </h1>

          <p>{hub.hero.description}</p>
        </div>
      </section>

      {/* Featured Briefing */}
      <section className="ai-feature-section">
        <div className="ai-feature-container">
          <div className="ai-feature-content">
            <h2 className="ai-feature-title">
              {hub.featured.titleLine1}
              <br />
              <span>{hub.featured.titleHighlight}</span>
              {hub.featured.titleSuffix}
            </h2>

            <p className="ai-feature-description">{hub.featured.description}</p>

            <div className="ai-feature-footer">
              <a href={hub.featured.buttonHref} className="btn-primary">
                <span>{hub.featured.buttonLabel}</span>
                <span className="ai-feature-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </div>

          <div className="ai-feature-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hub.featured.image} alt={hub.featured.imageAlt} />
            <span className="ai-feature-image-label">
              {hub.featured.imageLabel}
            </span>
          </div>
        </div>
      </section>

      {/* Perspectives Section */}
      <section className="perspectives-section">
        <div className="perspectives-container">
          <div className="perspectives-header">
            <h2>
              {hub.perspectives.heading.before}
              {hub.perspectives.heading.highlight ? (
                <span>{hub.perspectives.heading.highlight}</span>
              ) : null}
            </h2>
            <p>{hub.perspectives.subtitle}</p>
          </div>

          <div className="perspectives-grid">
            {hub.perspectives.cards.map((card) => (
              <article key={card.title} className={card.cardClass}>
                <div className="perspective-icon">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={card.icon} alt="" />
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Ideas Worth Exploring */}
      <InsightsIdeasClient
        heading={hub.ideas.heading}
        subtitle={hub.ideas.subtitle}
        filters={hub.ideas.filters}
        articles={hub.ideas.articles}
      />

      {/* Bottom CTA */}
      <section className="build-section">
        <div className="build-container">
          <div className="build-heading">
            <h2>
              {hub.cta.headingLine1}
              <br />
              <span>{hub.cta.headingHighlight}</span>
            </h2>
          </div>

          <div className="build-card">
            <div className="build-card-content">
              <div className="build-eyebrow">{hub.cta.eyebrow}</div>
              <h3>{hub.cta.headline}</h3>
              <Link href={hub.cta.buttonHref} className="btn-primary">
                <span>{hub.cta.buttonLabel}</span>
                <span className="build-arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
