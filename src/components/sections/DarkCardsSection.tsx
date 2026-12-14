"use client";

import React from "react";
import type { DarkCardsSectionData } from "@/types/content";

export function DarkCardsSection({ data }: { data: DarkCardsSectionData }) {
  const subtitleLines = (data.subtitle ?? "").split("\n");

  return (
    <section className="approach-section" id={data.id}>
      <div className="approach-container">
        {/* Section Heading */}
        <div className="approach-header">
          {data.eyebrow && (
            <span className="approach-label">{data.eyebrow}</span>
          )}

          <h2>
            {data.titlePrefix}
            {data.titleHighlight && (
              <>
                {" "}
                <span>{data.titleHighlight}</span>
              </>
            )}
            {data.titleSuffix && ` ${data.titleSuffix}`}
            {data.titleLine2 && (
              <>
                <br />
                {data.titleLine2}
              </>
            )}
          </h2>

          {data.subtitle && (
            <p>
              {subtitleLines.map((line, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <br className="approach-desktop-break" />}
                  {line}
                </React.Fragment>
              ))}
            </p>
          )}
        </div>

        {/* Approach Cards */}
        <div className="approach-grid">
          {data.cards.map((card) => (
            <article key={card.id} className="approach-card">
              <div className="approach-line">
                <span className="approach-dot" />
              </div>

              {card.number && (
                <span className="approach-number">{card.number}</span>
              )}

              <h3>{card.title}</h3>

              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
