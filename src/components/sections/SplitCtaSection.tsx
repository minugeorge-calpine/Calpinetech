"use client";

import React from "react";
import Link from "next/link";
import type { SplitCtaSectionData } from "@/types/content";

export function SplitCtaSection({ data }: { data: SplitCtaSectionData }) {
  return (
    <section id={data.id} className="build-section">
      <div className="build-container">
        <div className="build-heading">
          <h2>
            {data.titleLine1}
            {data.titleLine2 && (
              <>
                <br />
                {data.titleLine2}
              </>
            )}
            <br />
            <span>{data.titleHighlight}</span>
          </h2>
        </div>

        <div className="build-card">
          <div className="build-card-content">
            <div className="build-eyebrow">{data.cardEyebrow}</div>
            <h3>{data.cardTitle}</h3>
            <Link href={data.cta.href} className="btn-primary">
              <span>{data.cta.label}</span>
              <span className="build-arrow">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
