"use client";

import React, { useState } from "react";
import Link from "next/link";

const MAIN_FILTERS = [
  { id: "all", label: "All projects" },
  { id: "engineering", label: "Product Engineering" },
  { id: "ai", label: "AI & Data" },
  { id: "design", label: "Design & Brand" },
  { id: "cloud", label: "Cloud & DevOps" },
  { id: "hardware", label: "Hardware" },
];

const EXTRA_FILTERS = [
  { id: "consulting", label: "Consulting" },
  { id: "compliance", label: "Compliance" },
];

const APPROACH_CARDS = [
  {
    title: "Discover",
    subtitle: "UNDERSTAND THE CHALLENGE",
    description:
      "Explore user needs, business goals, and existing systems to define what matters.",
  },
  {
    title: "Design",
    subtitle: "DEFINE THE SOLUTION",
    description:
      "Shape the experience, architecture, and technology around the problem.",
  },
  {
    title: "Build",
    subtitle: "BRING IDEAS TO LIFE",
    description:
      "Bring design and engineering together through iterative development and testing.",
  },
  {
    title: "Evolve",
    subtitle: "IMPROVE WITH INSIGHT",
    description:
      "Use feedback and performance insights to refine the solution as needs change.",
  },
];

const FEATURED_PROJECTS = [
  {
    id: "featured-1",
    category: "LIFE SCIENCES · HEALTHCARE · APPLICATION ENGINEERING",
    title: "Digitizing Complex Life Science Workflows",
    description:
      "A life science organization needed to modernize complex workflows while maintaining the security, reliability and regulatory requirements expected from mission-critical software. Calpine combined application engineering, automation and domain expertise to deliver a scalable solution.",
    image: "/assets/image/case-study-feature.png",
    imageAlt: "Advanced engineering and life sciences technology workspace",
    highlights: [
      { title: "Regulated", subtitle: "Software environments" },
      { title: "Integrated", subtitle: "Digital workflows" },
      { title: "Scalable", subtitle: "Application architecture" },
    ],
  },
  {
    id: "featured-2",
    category: "LIFE SCIENCES · HEALTHCARE · APPLICATION ENGINEERING",
    title: "Digitizing Complex Life Science Workflows",
    description:
      "A life science organization needed to modernize complex workflows while maintaining the security, reliability and regulatory requirements expected from mission-critical software. Calpine combined application engineering, automation and domain expertise to deliver a scalable solution.",
    image: "/assets/image/case-study-feature.png",
    imageAlt: "Advanced engineering and life sciences technology workspace",
    highlights: [
      { title: "Regulated", subtitle: "Software environments" },
      { title: "Integrated", subtitle: "Digital workflows" },
      { title: "Scalable", subtitle: "Application architecture" },
    ],
  },
];

const CASE_STUDY_CARDS = Array.from({ length: 9 }, (_, idx) => ({
  id: `cs-${idx + 1}`,
  category: "LIFE SCIENCES",
  title: "Regulated Software for Life Science",
  description:
    "Building and modernizing software for life-science organizations with workflows designed around compliance, quality, and efficiency.",
}));

export default function CaseStudyPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [extraOpen, setExtraOpen] = useState(false);

  return (
    <>
      {/* Hero Section */}
      <section className="case-study-hero">
        <div className="case-study-circuit" aria-hidden="true">
          <svg viewBox="0 0 440 440" fill="none" xmlns="http://www.w3.org/2000/svg">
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

        <div className="case-study-content">
          <span className="case-study-eyebrow">OUR CASE STUDIES</span>

          <h1>
            Real Challenges. <span>Meaningful Outcomes.</span>
          </h1>

          <p>
            A closer look at how we turn complex business needs into thoughtful,
            real-world solutions.
          </p>

          {/* Category filters */}
          <div className="case-study-filters">
            {MAIN_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`case-filter ${activeFilter === f.id ? "active" : ""}`}
                data-filter={f.id}
                onClick={() => {
                  setActiveFilter(f.id);
                  setExtraOpen(false);
                }}
              >
                {f.label}
              </button>
            ))}

            <button
              type="button"
              className="case-filter case-view-more"
              id="caseViewMore"
              aria-expanded={extraOpen}
              onClick={() => setExtraOpen((o) => !o)}
            >
              View more <span>⌄</span>
            </button>

            <div
              className={`case-extra-filters ${extraOpen ? "open" : ""}`}
              id="caseExtraFilters"
            >
              {EXTRA_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`case-filter ${activeFilter === f.id ? "active" : ""}`}
                  data-filter={f.id}
                  onClick={() => {
                    setActiveFilter(f.id);
                    setExtraOpen(false);
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Approach Section */}
      <section className="calpine-approach-section">
        <div className="calpine-approach-header">
          <div className="calpine-approach-intro">
            <span className="calpine-approach-label">OUR APPROACH</span>
            <p>From understanding the challenge to building the solution.</p>
          </div>

          <span className="calpine-approach-meta">
            CALPINE · ENGINEERING IN PRACTICE
          </span>
        </div>

        <div className="calpine-approach-grid">
          {APPROACH_CARDS.map((card) => (
            <article key={card.title} className="calpine-approach-card">
              <h2>{card.title}</h2>
              <span className="calpine-approach-line" />
              <h3>{card.subtitle}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="calpine-featured-projects">
        <div className="calpine-featured-container">
          <div className="calpine-featured-header">
            <div className="calpine-featured-heading">
              <span className="calpine-featured-eyebrow">
                FLAGSHIP ENGAGEMENTS
              </span>
              <h2>Featured Projects</h2>
            </div>

            <p className="calpine-featured-intro">
              Architected on proprietary Calpine AI accelerators: Slingshot,
              Bodhi, and Sustain with regulated engineering discipline.
            </p>
          </div>

          {FEATURED_PROJECTS.map((proj) => (
            <article key={proj.id} className="calpine-project-card">
              <div className="calpine-project-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={proj.image} alt={proj.imageAlt} />
              </div>

              <div className="calpine-project-content">
                <span className="calpine-project-category">
                  {proj.category}
                </span>

                <h3>{proj.title}</h3>

                <p className="calpine-project-description">
                  {proj.description}
                </p>

                <div className="calpine-project-highlights">
                  {proj.highlights.map((h) => (
                    <div key={h.title} className="calpine-project-highlight">
                      <h4>{h.title}</h4>
                      <p>{h.subtitle}</p>
                    </div>
                  ))}
                </div>

                <div className="calpine-project-footer">
                  <Link href="/case-study/overview" className="btn-primary">
                    Read full Case Study <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Case Studies Grid */}
      <section className="case-study-section">
        <div className="case-study-grid">
          {CASE_STUDY_CARDS.map((card) => (
            <article key={card.id} className="case-study-card">
              <p className="case-study-category">{card.category}</p>
              <h3 className="case-study-title">{card.title}</h3>
              <p className="case-study-description">{card.description}</p>
              <div className="case-study-footer">
                <Link href="/case-study/overview" className="case-study-link">
                  Explore Case study <span>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="build-section">
        <div className="build-container">
          <div className="build-heading">
            <h2>
              Let&apos;s Build Something
              <br />
              <span> Better</span>
            </h2>
          </div>

          <div className="build-card">
            <div className="build-card-content">
              <div className="build-eyebrow">READY TO START?</div>

              <h3>
                Join thousands of businesses powering their future with Calpine.
              </h3>

              <Link href="/contact" className="btn-primary">
                <span>Let’s connect</span>
                <span className="build-arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
