import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Our Process · From the First Question to Lasting Impact | Calpine Tech",
  description:
    "Consulting, thoughtful design, and reliable engineering — turning strategic enterprise requirements into scalable, dependable digital products.",
};

export default function OurProcessPage() {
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
          <span className="about-calpine-eyebrow">Our process</span>

          <h1>
            From the First Question to <span>Lasting Impact.</span>
          </h1>

          <p>
            Consulting, thoughtful design, and reliable engineering — turning
            strategic enterprise requirements into scalable, dependable digital
            products.
          </p>
        </div>
      </section>

      {/* Calpine Process Section */}
      <section className="calpine-process-section">
        <div className="calpine-process-header">
          <h2>
            We Turn Your Ideas Into <span>Real-World Solutions.</span>
          </h2>

          <p>
            Expert consulting, disciplined architecture, and dependable
            distributed engineering across four continuous phases.
          </p>
        </div>

        <div className="calpine-process-grid">
          {/* Discover */}
          <article className="calpine-process-card discover">
            <div className="calpine-process-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/discover.png" alt="" />
            </div>

            <h3>Discover</h3>

            <p>
              Forensic operational audits, requirement unearthing, legacy debt
              boundaries, and user friction telemetry.
            </p>
          </article>

          {/* Design */}
          <article className="calpine-process-card design">
            <div className="calpine-process-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/design.png" alt="" />
            </div>

            <h3>Design</h3>

            <p>
              Interaction choreography, tokenized systems (W3C), and functional
              prototype sandboxes verified against actual query loads.
            </p>
          </article>

          {/* Build */}
          <article className="calpine-process-card build">
            <div className="calpine-process-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/build.png" alt="" />
            </div>

            <h3>Build</h3>

            <p>
              Resilient distributed cloud architecture, trunk delivery, paired
              design-engineering reviews, and automated chaos testing.
            </p>
          </article>

          {/* Evolve */}
          <article className="calpine-process-card evolve">
            <div className="calpine-process-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/evolv.png" alt="" />
            </div>

            <h3>Evolve</h3>

            <p>
              OpenTelemetry APM tracing, behavioral cohort reviews, and
              automated feedback loop directly back to discovery.
            </p>
          </article>
        </div>
      </section>

      {/* Discovery Section */}
      <section className="calpine-discovery-section">
        <div className="calpine-discovery-container">
          <div className="calpine-discovery-header">
            <h2>
              Understand The Problem Before <span>Defining The Solution.</span>
            </h2>

            <p>
              Premature architecture is the single greatest driver of technical
              debt. At Calpine, discovery is an empirical forensic investigation
              into your operating model, regulatory dependencies, and latent
              commercial advantages.
            </p>
          </div>

          <div className="calpine-discovery-grid">
            <article className="calpine-discovery-item">
              <h3>Stakeholder Discourse</h3>
              <p>
                Dissecting organizational tensions, unstated strategic goals,
                and operational bottlenecks that conventional PRDs miss.
              </p>
            </article>

            <article className="calpine-discovery-item">
              <h3>User Behavioral Telemetry</h3>
              <p>
                Synthesizing drop-off matrices and contextual inquiries to map
                genuine friction points with mathematical accuracy.
              </p>
            </article>

            <article className="calpine-discovery-item">
              <h3>Debt &amp; Boundary Audit</h3>
              <p>
                Deep inspection of API contracts, database contention, legacy
                vendor knots, and security perimeter limits.
              </p>
            </article>

            <article className="calpine-discovery-item">
              <h3>Falsifiable Hypotheses</h3>
              <p>
                Formulating testable technical specifications that bridge
                business viability directly with software primitives.
              </p>
            </article>
          </div>

          <div className="calpine-discovery-artifacts">
            <h4>VERIFIED DISCOVERY ARTIFACTS:</h4>

            <div className="calpine-discovery-tags">
              <span className="calpine-discovery-tag">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="6.1" />
                  <path d="m5.2 8 1.8 1.8 3.8-4" />
                </svg>
                Systems Topology Map
              </span>

              <span className="calpine-discovery-tag">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="6.1" />
                  <path d="m5.2 8 1.8 1.8 3.8-4" />
                </svg>
                Technical Debt Register
              </span>

              <span className="calpine-discovery-tag">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="6.1" />
                  <path d="m5.2 8 1.8 1.8 3.8-4" />
                </svg>
                SLO &amp; Performance Matrix
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Calpine Design Section */}
      <section className="calpine-design-section">
        <div className="calpine-design-container">
          <div className="calpine-design-content">
            <header className="calpine-design-header">
              <h2>
                Shape The Right Experience Around{" "}
                <span>The Real Problem.</span>
              </h2>

              <p>
                Design is the structural translation of organizational
                complexity into human clarity. We construct systematic visual
                grammars, unambiguous state models, and scalable interface
                tokens tailored to high-consequence enterprise workflows.
              </p>
            </header>

            <div className="calpine-design-grid">
              <article className="calpine-design-card">
                <h3>[02.A] Choreographed Journeys</h3>
                <p>
                  Mapping multi-actor workflows against latency boundaries,
                  background tasks, and error fallback states.
                </p>
              </article>

              <article className="calpine-design-card">
                <h3>[02.B] Cognitive Load Reduction</h3>
                <p>
                  Hierarchical structuring of mission-critical data streams to
                  eliminate decision paralysis for operators.
                </p>
              </article>

              <article className="calpine-design-card">
                <h3>[02.C] Interactive High-Fi Sandboxes</h3>
                <p>
                  Prototypes running on actual representative schema to validate
                  usability under extreme loads.
                </p>
              </article>

              <article className="calpine-design-card">
                <h3>[02.D] Tokenized Component Engines</h3>
                <p>
                  Synchronizing spacing, typography, motion curves, and semantic
                  colors directly to GitHub code packages.
                </p>
              </article>
            </div>

            <div className="calpine-design-artifacts">
              <h4>VERIFIED DESIGN ARTIFACTS:</h4>

              <div className="calpine-design-tags">
                <span className="calpine-design-tag">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.1" />
                    <path d="m5.2 8 1.8 1.8 3.8-4" />
                  </svg>
                  Multi-Touchpoint State Models
                </span>

                <span className="calpine-design-tag">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.1" />
                    <path d="m5.2 8 1.8 1.8 3.8-4" />
                  </svg>
                  Tokenized Production Design System
                </span>

                <span className="calpine-design-tag">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.1" />
                    <path d="m5.2 8 1.8 1.8 3.8-4" />
                  </svg>
                  WCAG 2.1 AAA Accessibility Dossier
                </span>
              </div>
            </div>
          </div>

          <div className="calpine-design-visual">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/image/process-section.png"
              alt="Robotic hand interacting with a glowing digital atom"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Launch Section */}
      <section className="launch-section">
        <div className="launch-container">
          <div className="launch-heading">
            <h2>
              Launch Is The Beginning Of
              <br />
              <span>What Comes Next.</span>
            </h2>

            <p>
              Production software is a living organism shaped by real-world
              load, organizational changes, and shifting customer behavior.
              Launch is not an off-ramp; it is the origin point of empirical
              telemetry that continuously refines the system.
            </p>
          </div>

          <div className="launch-cards">
            <article className="launch-card telemetry-card">
              <div className="launch-icon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/process-1.png" alt="" />
              </div>

              <h3>Real-Time APM &amp; Tracing</h3>

              <p className="launch-description">
                Distributed OpenTelemetry agents monitor Core Web Vitals,
                endpoint latencies, and error budgets across all regions.
              </p>

              <div className="launch-card-footer">
                <span>SAMPLING RATE</span>
                <strong>100% DISTRIBUTED</strong>
              </div>
            </article>

            <article className="launch-card behavior-card">
              <div className="launch-icon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/process-2.png" alt="" />
              </div>

              <h3>Cohort Behavioral Audits</h3>

              <p className="launch-description">
                Observing friction points, adoption decay curves, and conversion
                drop-offs to generate high-leverage enhancements.
              </p>

              <div className="launch-card-footer">
                <span>CADENCE</span>
                <strong>BI-WEEKLY REVIEW</strong>
              </div>
            </article>

            <article className="launch-card prioritization-card">
              <div className="launch-icon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/process-3.png" alt="" />
              </div>

              <h3>ROI-Driven Backlog</h3>

              <p className="launch-description">
                Ruthlessly scoring candidate roadmap features using economic
                impact matrices and SLA stability requirements.
              </p>

              <div className="launch-card-footer">
                <span>VALUE DELIVERY</span>
                <strong>CONTINUOUS SHIP</strong>
              </div>
            </article>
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
