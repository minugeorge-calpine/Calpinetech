"use client";

import React, { useState } from "react";
import Link from "next/link";

const IDEA_FILTERS = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI & Technology" },
  { id: "life", label: "Life Sciences" },
  { id: "design", label: "Design & Experience" },
  { id: "digital", label: "Digital Transformation" },
];

const IDEA_ARTICLES = [
  {
    id: "ai-experiments",
    category: "ai",
    image: "/assets/image/ai-computing.png",
    alt: "AI server infrastructure",
    badge: "AI & TECHNOLOGY",
    meta: "COGNITIVE SYSTEMS",
    readTime: "6 min read",
    title: "From AI Experiments to Real Business Impact",
    description:
      "How forward-looking organizations transcend sandboxes to operationalize multi-agent LLM directly into institutional core processes.",
  },
  {
    id: "connected-labs",
    category: "life",
    image: "/assets/image/lab-operation.png",
    alt: "Modern pharmaceutical laboratory",
    badge: "LIFE SCIENCES",
    meta: "LAB OPERATIONS",
    readTime: "7 min read",
    title: "Building Smarter, More Connected Laboratories",
    description:
      "Modernizing pharmaceutical R&D with unified LIMS architectures, automated sample tracking, and regulatory-grade continuous data provenance.",
  },
  {
    id: "designing-around-people",
    category: "design",
    image: "/assets/image/product-exp.png",
    alt: "Team discussing product design",
    badge: "DESIGN & UX",
    meta: "PRODUCT EXPERIENCE",
    readTime: "5 min read",
    title: "Designing Digital Experiences Around People",
    description:
      "Why executive platforms must trade decorative novelty for cognitive clarity, reducing administrative friction through intentional editorial architecture.",
  },
  {
    id: "modernizing-legacy",
    category: "digital",
    image: "/assets/image/enterprise-cloude.png",
    alt: "Enterprise network modernization",
    badge: "MODERNIZATION",
    meta: "ENTERPRISE CLOUD",
    readTime: "8 min read",
    title: "Modernizing Legacy Systems for What's Next",
    description:
      "Strategic decoupling of thirty-year-old mainframe databases into event-driven cloud fabrics without interrupting mission-critical institutional operations.",
  },
  {
    id: "autonomous-agents",
    category: "ai",
    image: "/assets/image/financial-agent.png",
    alt: "Financial analytics dashboard",
    badge: "AI & GOVERNANCE",
    meta: "FINANCIAL AGENTS",
    readTime: "10 min read",
    title: "Autonomous Agents in Capital Governance",
    description:
      "Synthesizing multi-modal risk signals: How sovereign funds and commercial banks deploy localized LLMs to audit exposure across geopolitical shifts.",
  },
  {
    id: "generative-chemistry",
    category: "life",
    image: "/assets/image/bioinfo.png",
    alt: "Molecular structure visualization",
    badge: "GENERATIVE BIO",
    meta: "BIOINFORMATICS",
    readTime: "6 min read",
    title: "Generative Chemistry & High-Throughput Screening",
    description:
      "Accelerating hit-to-lead timelines from 18 months to 90 days using distributed quantum-compatible simulation pipelines.",
  },
];

export default function InsightsPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  const visibleArticles =
    activeFilter === "all"
      ? IDEA_ARTICLES
      : IDEA_ARTICLES.filter((a) => a.category === activeFilter);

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
          <span className="about-calpine-eyebrow">
            INSIGHTS &amp; PERSPECTIVES
          </span>

          <h1>
            Ideas that move <span>Business forward.</span>
          </h1>

          <p>
            Explore the ideas, technologies, and strategies shaping tomorrow.
            Discover new perspectives on AI, digital transformation, life
            sciences, and design that help businesses turn complexity into
            opportunity.
          </p>
        </div>
      </section>

      {/* Featured Briefing */}
      <section className="ai-feature-section">
        <div className="ai-feature-container">
          <div className="ai-feature-content">
            <h2 className="ai-feature-title">
              Beyond Automation: Building
              <br />
              <span>Smarter Businesses</span> With AI
            </h2>

            <p className="ai-feature-description">
              Discover how businesses can integrate intelligent technologies
              into everyday workflows to improve efficiency, enable smarter
              decisions, and unlock new opportunities across legacy operational
              landscapes.
            </p>

            <div className="ai-feature-tags">
              <span>21 CFR Part 11</span>
              <span>Multi-Agent Orchestration</span>
              <span>Enterprise LLM</span>
            </div>

            <blockquote className="ai-feature-quote">
              &ldquo;The competitive frontier is no longer deploying algorithms,
              but building systemic institutional trust in their outputs.&rdquo;
            </blockquote>

            <div className="ai-feature-footer">
              <div className="ai-feature-author">
                <div className="ai-feature-avatar">MC</div>

                <div className="ai-feature-author-details">
                  <h3>Dr. Marcus Chen</h3>
                  <p>Senior Partner, Cognitive Computing</p>
                </div>
              </div>

              <a href="#ideas-exploring" className="btn-primary">
                <span>View insight</span>
                <span className="ai-feature-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </div>

          <div className="ai-feature-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/image/ai-computing.png"
              alt="Calpine Group AI computing technology"
            />

            <span className="ai-feature-image-label">
              Executive Briefing #01
            </span>
          </div>
        </div>
      </section>

      {/* Perspectives Section */}
      <section className="perspectives-section">
        <div className="perspectives-container">
          <div className="perspectives-header">
            <h2>
              Perspectives For A <span>Changing World.</span>
            </h2>

            <p>
              Consulting that starts with the problem, not the technology.
            </p>
          </div>

          <div className="perspectives-grid">
            <article className="perspective-card perspective-ai">
              <div className="perspective-icon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/insight-box-1.png" alt="" />
              </div>

              <h3>AI &amp; Technology</h3>

              <p>
                Discover how AI, modern software, and emerging technologies are
                transforming businesses from the architecture up.
              </p>
            </article>

            <article className="perspective-card perspective-life">
              <div className="perspective-icon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/insight-box-2.png" alt="" />
              </div>

              <h3>Life Sciences</h3>

              <p>
                Explore digital laboratory solutions, data integrity frameworks,
                and connected clinical research workflows.
              </p>
            </article>

            <article className="perspective-card perspective-design">
              <div className="perspective-icon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/insight-box-3.png" alt="" />
              </div>

              <h3>Design &amp; Experience</h3>

              <p>
                Discover how thoughtful UX, cognitive ergonomics, and
                human-centered design create resilient customer platforms.
              </p>
            </article>

            <article className="perspective-card perspective-digital">
              <div className="perspective-icon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/insight-box-4.png" alt="" />
              </div>

              <h3>Digital Transformation</h3>

              <p>
                Learn how core modernization, API fabrics, and resilient cloud
                architectures sustain enterprise longevity.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Ideas Worth Exploring */}
      <section className="ideas-section" id="ideas-exploring">
        <div className="ideas-container">
          <div className="ideas-header">
            <h2>
              Ideas Worth <span>Exploring.</span>
            </h2>

            <p>
              Explore the latest perspectives, practical guides, and emerging
              trends across technology, business, and digital innovation.
            </p>
          </div>

          <div className="ideas-filters">
            {IDEA_FILTERS.map((f) => (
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
                key={article.id}
                className="ideas-card"
                data-category={article.category}
              >
                <div className="ideas-image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={article.image} alt={article.alt} />
                  <span className="ideas-badge">{article.badge}</span>
                </div>
                <div className="ideas-card-content">
                  <div className="ideas-meta">
                    <span>{article.meta}</span>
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
