"use client";

import React, { useState } from "react";
import Link from "next/link";

const SOLUTION_SLIDES = [
  {
    src: "/assets/image/case-study-solution.png",
    alt: "Asset management dashboard",
  },
  {
    src: "/assets/image/case-study-solution.png",
    alt: "Connected asset information",
  },
  {
    src: "/assets/image/case-study-solution.png",
    alt: "Document management dashboard",
  },
  {
    src: "/assets/image/case-study-solution.png",
    alt: "Reminder and renewal dashboard",
  },
];

export default function CaseStudyOverviewPage() {
  const [slideIdx, setSlideIdx] = useState(0);

  return (
    <>
      {/* Project Overview Hero */}
      <section className="case-overview-section">
        <div className="case-overview-container">
          <Link href="/case-study" className="case-overview-back">
            <span aria-hidden="true">←</span>
            Back to case studies
          </Link>

          <div className="case-overview-content">
            <div className="case-overview-text">
              <span className="case-overview-label">PROJECT OVERVIEW</span>

              <h1>
                Digitizing Complex Life
                <br className="desktop-break" /> Science Workflows
              </h1>

              <p>
                A life science organization needed to modernize complex
                workflows while maintaining the security, reliability and
                regulatory requirements expected from mission-critical software.
              </p>

              <p>
                Calpine combined application engineering, automation and domain
                expertise to create a more connected digital workflow—helping
                teams work more efficiently while supporting regulated
                environments.
              </p>
            </div>

            <div className="case-overview-visual">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/case-study-hero.png"
                alt="Life science software dashboard displayed on a laptop"
                className="case-overview-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* The Challenge */}
      <section className="challenge-section">
        <div className="challenge-container">
          <div className="challenge-heading">
            <span className="challenge-eyebrow">THE CHALLENGE</span>
            <h2>When information lives everywhere.</h2>
          </div>

          <div className="challenge-grid">
            <article className="challenge-card">
              <div className="challenge-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 2.75h8l6 6v12.5H6a2 2 0 0 1-2-2v-14.5a2 2 0 0 1 2-2Z" />
                  <path d="M14 2.75v6h6M8 14h8M8 17.5h8" />
                </svg>
              </div>
              <h3>Scattered records</h3>
              <p>Asset details spread across files and folders.</p>
            </article>

            <article className="challenge-card">
              <div className="challenge-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="5" r="3" />
                  <circle cx="5" cy="9" r="2.5" />
                  <circle cx="19" cy="9" r="2.5" />
                  <path d="M6 20v-2a6 6 0 0 1 12 0v2H6Z" />
                  <path d="M2 19v-2a4 4 0 0 1 4-4M22 19v-2a4 4 0 0 0-4-4" />
                </svg>
              </div>
              <h3>Unclear responsibilities</h3>
              <p>
                Important information disconnected from the people who need it.
              </p>
            </article>

            <article className="challenge-card">
              <div className="challenge-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="17" rx="2" />
                  <path d="M7 2v6M17 2v6M3 10h18" />
                </svg>
              </div>
              <h3>Missed follow-ups</h3>
              <p>Dates and renewals managed separately.</p>
            </article>
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section className="solution-section">
        <div className="solution-container">
          <div className="solution-heading">
            <span className="solution-eyebrow">THE SOLUTION</span>
            <h2>Designed around the whole picture.</h2>
          </div>

          <div className="solution-slider" id="solutionSlider">
            <div className="solution-slides">
              {SOLUTION_SLIDES.map((slide, idx) => (
                <div
                  key={idx}
                  className={`solution-slide ${idx === slideIdx ? "active" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={slide.src} alt={slide.alt} />
                </div>
              ))}
            </div>

            <div className="solution-dots" aria-label="Slider navigation">
              {SOLUTION_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`solution-dot ${idx === slideIdx ? "active" : ""}`}
                  aria-label={`Slide ${idx + 1}`}
                  aria-current={idx === slideIdx ? "true" : undefined}
                  onClick={() => setSlideIdx(idx)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What Our Client Receives */}
      <section className="client-receives-section">
        <div className="client-receives-container">
          <span className="client-receives-label">
            WHAT OUR CLIENT RECEIVES
          </span>

          <h2>Everything your users need, connected in one place.</h2>

          <div className="client-receives-description">
            <p>
              We helped MyDOK bring its core asset management services into one
              seamless digital platform, creating a more connected and
              effortless experience for its clients. By bringing portfolios,
              important documents, nominee details, and essential reminders
              together, we transformed the way users access, organise, and
              manage their information.
            </p>

            <p>
              The platform was designed to give users a clearer overview of
              their assets, make important documents easier to find, and
              simplify the management of critical details. With structured
              workflows and timely reminders for important dates, renewals, and
              follow-ups, users can stay organised and manage their
              responsibilities with greater confidence, without having to
              navigate multiple disconnected processes.
            </p>

            <p>
              Beyond improving the user experience, the solution provides MyDOK
              with a unified digital foundation that brings its services
              together in a consistent, intuitive interface. Every interaction
              was designed to reduce unnecessary complexity, improve
              accessibility, and make essential information easier to manage,
              creating an experience that serves users&apos; immediate needs
              while supporting the business as it continues to evolve.
            </p>
          </div>

          <div className="client-receives-features">
            <div className="client-feature">
              <div className="client-feature-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6.5h7l2 2H21v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
              </div>
              <div>
                <h3>Organise by portfolio</h3>
                <p>Group assets in a way that works for your family.</p>
              </div>
            </div>

            <div className="client-feature">
              <div className="client-feature-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 2.5h8l5 5V21H6a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2z" />
                  <path d="M14 2.5v5h5M8 12h7M8 16h7" />
                </svg>
              </div>
              <div>
                <h3>Keep documents connected</h3>
                <p>Store and link relevant documents to each asset.</p>
              </div>
            </div>

            <div className="client-feature">
              <div className="client-feature-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="17" rx="2" />
                  <path d="M7 2v6M17 2v6M3 10h18" />
                </svg>
              </div>
              <div>
                <h3>Plan reminders</h3>
                <p>Track important dates, renewals and follow-ups.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Highlights */}
      <section className="solution-highlights">
        <div className="highlights-container">
          <div className="highlights-heading">
            <span className="highlights-eyebrow">SOLUTION HIGHLIGHTS</span>
            <h2>What the experience brings together.</h2>
          </div>

          <div className="highlights-grid">
            <article className="highlight-item">
              <div className="highlight-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>
              <h3>A central view</h3>
              <p>See assets, documents and people in one clear structure.</p>
            </article>

            <article className="highlight-item">
              <div className="highlight-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 2.5h8l5 5V21H6a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2Z" />
                  <path d="M14 2.5v5h5M8 13h7M8 16.5h7" />
                </svg>
              </div>
              <h3>Connected records</h3>
              <p>Keep relevant documents linked to each asset.</p>
            </article>

            <article className="highlight-item">
              <div className="highlight-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="17" rx="2" />
                  <path d="M7 2v6M17 2v6M3 10h18" />
                </svg>
              </div>
              <h3>Clearer follow-ups</h3>
              <p>Stay on top of important dates and renewals.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Related Work */}
      <section className="related-work-section">
        <div className="related-work-container">
          <div className="related-work-heading">
            <span className="related-work-eyebrow">RELATED WORK</span>
            <h2>Explore more of our work.</h2>
          </div>

          <div className="related-work-grid">
            <Link href="/products" className="related-work-card">
              <div className="related-work-card-header">
                <div className="related-work-card-info">
                  <h3>Pineglance</h3>
                  <p>Event photo discovery</p>
                </div>
                <span className="related-work-arrow" aria-hidden="true">
                  →
                </span>
              </div>

              <div className="related-work-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/image/case-study-pinegalnz.png"
                  alt="Pineglance dashboard displayed on a tablet"
                />
              </div>
            </Link>

            <Link href="/products" className="related-work-card">
              <div className="related-work-card-header">
                <div className="related-work-card-info">
                  <h3>Infrata</h3>
                  <p>Data governance for life sciences</p>
                </div>
                <span className="related-work-arrow" aria-hidden="true">
                  →
                </span>
              </div>

              <div className="related-work-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/image/case-study-infratra.png"
                  alt="Infrata data governance dashboard displayed on a tablet"
                />
              </div>
            </Link>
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
