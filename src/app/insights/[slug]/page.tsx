import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getInsightsContent } from "@/lib/content-loader";
import type { SplitHeading } from "@/types/insights";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  const data = getInsightsContent();
  if (!data) return [];
  return Object.keys(data.topics).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getInsightsContent()?.topics[slug];
  if (!page) {
    return { title: "Insights | Calpine Technologies" };
  }
  return {
    title: page.metaTitle,
    description: page.hero.description,
  };
}

function renderHeading(h: SplitHeading) {
  return (
    <>
      {h.before}
      {h.highlight ? <span>{h.highlight}</span> : null}
      {h.after || null}
    </>
  );
}

export default async function InsightTopicPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getInsightsContent()?.topics[slug];

  if (!page) {
    notFound();
  }

  return (
    <>
      {/* Category Hero Section */}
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
          <span className="about-calpine-eyebrow">{page.hero.eyebrow}</span>
          <h1>{renderHeading(page.hero.heading)}</h1>
          <p>{page.hero.description}</p>
        </div>
      </section>

      {/* Perspectives Section */}
      <section className="perspectives-section">
        <div className="perspectives-container">
          <div className="perspectives-header">
            <h2>{renderHeading(page.perspectives.heading)}</h2>
            <p>{page.perspectives.subtitle}</p>
          </div>
          <div className="perspectives-grid">
            {page.perspectives.cards.map((card) => (
              <article key={card.title} className={card.cardClass}>
                <div className="perspective-icon">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={card.icon} alt="" className="src" />
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Business Outcomes Section */}
      <section className="ai-business-section">
        <div className="ai-business-container">
          <div className="ai-business-left">
            <h2>{renderHeading(page.business.heading)}</h2>
            <p className="ai-business-description">{page.business.subtitle}</p>
            <div className="ai-business-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={page.business.image} alt={page.business.imageAlt} />
            </div>
          </div>
          <div className="ai-business-right">
            {page.business.items.map((item) => (
              <div key={item.number} className="ai-business-item">
                <span className="ai-business-number">{item.number}</span>
                <div className="ai-business-item-content">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ideas Section */}
      <section className="ideas-section" id="ideas">
        <div className="ideas-container">
          <div className="ideas-header">
            <h2>{renderHeading(page.ideas.heading)}</h2>
            <p>{page.ideas.subtitle}</p>
          </div>
          <div className="ideas-grid">
            {page.ideas.cards.map((card) => (
              <article
                key={card.title}
                className="ideas-card"
                data-category="all"
              >
                <div className="ideas-image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={card.image} alt={card.imageAlt} />
                  <span className="ideas-badge">{card.badge}</span>
                </div>
                <div className="ideas-card-content">
                  <div className="ideas-meta">
                    <span>{card.category}</span>
                    <small>{card.readTime}</small>
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="build-section">
        <div className="build-container">
          <div className="build-heading">
            <h2>{renderHeading(page.cta.heading)}</h2>
          </div>
          <div className="build-card">
            <div className="build-card-content">
              <div className="build-eyebrow">{page.cta.eyebrow}</div>
              <h3>{page.cta.headline}</h3>
              <Link href={page.cta.buttonHref || "/insights"} className="btn-primary">
                <span>{page.cta.buttonLabel}</span>
                <span className="build-arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
