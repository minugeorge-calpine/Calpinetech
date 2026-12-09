"use client";

import React from "react";
import Link from "next/link";
import type { CultureBentoSectionData } from "@/types/content";

export function CultureBentoSection({
  data,
}: {
  data: CultureBentoSectionData;
}) {
  return (
    <section id={data.id} className="culture-section">
      <div className="culture-grid">
        {/* Left: Work Culture */}
        <article className="culture-card culture-main">
          <div className="culture-main-content">
            <h2>{data.workCulture.title}</h2>
            <p>{data.workCulture.description}</p>
          </div>

          <Link
            href={data.workCulture.href}
            className="culture-arrow"
            aria-label="Explore Work Culture"
          >
            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M17 7l-10 10" />
                <path d="M8 7l9 0l0 9" />
              </svg>
            </span>
          </Link>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.workCulture.image}
            alt={data.workCulture.alt}
            className="culture-main-image"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallback) {
                img.dataset.fallback = "1";
                img.src = "/images/culture-team.svg";
              }
            }}
          />
        </article>

        {/* Right Column */}
        <div className="culture-right">
          {/* CSR Activities */}
          <article className="culture-card csr-card">
            <div className="csr-content">
              <h3>{data.csr.title}</h3>
              <p>{data.csr.description}</p>
            </div>

            <Link
              href={data.csr.href}
              className="culture-arrow"
              aria-label="Explore CSR Activities"
            >
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M17 7l-10 10" />
                  <path d="M8 7l9 0l0 9" />
                </svg>
              </span>
            </Link>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.csr.image}
              alt={data.csr.alt}
              className="csr-image"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = "1";
                  img.src = "/images/csr-community.svg";
                }
              }}
            />
          </article>

          {/* Kerala / Solutions */}
          <article className="culture-card kerala-card">
            <div className="kerala-content">
              <h3>
                {data.rooted.title}
                {data.rooted.titleLine2 && (
                  <>
                    <br />
                    {data.rooted.titleLine2}
                  </>
                )}
              </h3>
              <p>{data.rooted.description}</p>
              <Link href={data.rooted.linkHref} className="solutions-link">
                {data.rooted.linkLabel}
                <span>→</span>
              </Link>
            </div>

            <div className="kerala-map">
              {data.rooted.mapImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.rooted.mapImage}
                  alt="Kerala map"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
