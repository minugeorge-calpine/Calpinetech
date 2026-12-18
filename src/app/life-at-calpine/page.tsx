import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Life @ Calpine · Work Culture & CSR | Calpine Tech",
  description:
    "At Calpine, we bring curious minds and diverse talents together to solve meaningful challenges, explore new possibilities, and build technology that makes a difference.",
};

export default function LifeAtCalpinePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="products-hero" id="life-at-calpine">
        <div className="products-hero-container">
          <span className="about-calpine-eyebrow">Life @ Calpine</span>

          <h1 className="products-hero-title">
            A Place to Grow, <span>Create &amp; Belong</span>
          </h1>

          <p className="products-hero-description">
            At Calpine, we bring curious minds and diverse talents together to
            solve meaningful
            <br className="products-desktop-break" /> challenges, explore new
            possibilities, and build technology that makes a difference. Every
            day is an opportunity to learn, collaborate, and grow together.
          </p>

          <div className="products-hero-actions">
            <Link href="/contact" className="products-btn-primary">
              Explore Open Roles <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Section 1: Team Photo Gallery */}
      <section className="culture-gallery-section">
        <div className="culture-gallery-container">
          <div className="culture-gallery-grid">
            {/* Main group photo */}
            <div className="culture-gallery-main">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/team-img.png"
                alt="Calpine team gathering"
              />
            </div>

            {/* Middle stacked photos */}
            <div className="culture-gallery-middle">
              <div className="culture-gallery-small">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/football.png" alt="Team event" />
              </div>

              <div className="culture-gallery-small">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/image/cricket.png" alt="Team sports" />
              </div>
            </div>

            {/* Celebration photo */}
            <div className="culture-gallery-feature">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/team-img.png"
                alt="Team celebration"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Workplace Culture */}
      <section className="culture-values-section">
        <div className="culture-values-container">
          <div className="culture-values-heading">
            <h2>
              More Than
              <br />
              <span>Just A Workplace</span>
            </h2>

            <p>
              At Calpine, we believe great work begins with great people. We
              foster an environment where ideas are welcomed, collaboration
              comes naturally, and every individual has the opportunity to make
              an impact.
            </p>
          </div>

          <div className="culture-values-grid">
            <div className="culture-value-card">
              <h3>
                Learn &amp;
                <br /> Grow
              </h3>
              <p>Build skills. Expand possibilities.</p>
            </div>

            <div className="culture-value-card">
              <h3>
                Collaborate &amp;
                <br /> Create
              </h3>
              <p>Better ideas begin together.</p>
            </div>

            <div className="culture-value-card">
              <h3>
                Celebrate
                <br /> Together
              </h3>
              <p>Every milestone matters.</p>
            </div>

            <div className="culture-value-card">
              <h3>
                Make an
                <br /> Impact
              </h3>
              <p>Technology with a purpose.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: CSR Activities */}
      <section className="culture-csr-section" id="csr">
        <div className="culture-csr-container">
          <div className="culture-csr-heading">
            <h2>
              Our CSR <span>Activities</span>
            </h2>

            <p>
              At Calpine, we believe in creating a positive impact beyond
              business. Through our CSR initiatives, we strive to support
              communities, promote sustainability, and contribute to a better,
              more inclusive future.
            </p>
          </div>

          <div className="culture-csr-grid">
            <div className="culture-csr-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/csrone.png"
                alt="Community tree planting activity"
              />
            </div>

            <div className="culture-csr-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/csr-two.png"
                alt="Environmental sustainability"
              />
            </div>

            <div className="culture-csr-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/csr-three.png"
                alt="Team sports activity"
              />
            </div>

            <div className="culture-csr-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/csr-four.png"
                alt="Community support initiative"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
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
