"use client";

import React, { useState } from "react";
import type { SecurityComplianceSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";

export function SecurityComplianceSection({
  data,
}: {
  data: SecurityComplianceSectionData;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id={data.id} className="compliance-section-dark">
      <div className="compliance-container">
        <div className="compliance-header">
          <h2>
            <span>{data.eyebrow}</span>
            {data.title}
          </h2>
          <p>{data.subtitle}</p>
        </div>

        <div className="compliance-grid">
          {data.pillars.map((pillar) => (
            <div key={pillar.id} className="compliance-card">
              <div className="compliance-card-heading">
                {pillar.iconImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pillar.iconImage}
                    alt={pillar.title}
                    className="src"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <DynamicIcon name={pillar.icon} className="h-8 w-8" />
                )}
                <h3>{pillar.title}</h3>
              </div>
              <h4>{pillar.subtitle}</h4>
              <p>{pillar.description}</p>
            </div>
          ))}
        </div>

        {data.cta && (
          <div className="compliance-footer">
            <button
              type="button"
              className="compliance-cta"
              aria-expanded={expanded}
              aria-controls="compliance-details"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded
                ? "Hide compliance details"
                : data.cta.label}
              <span className="compliance-arrow">
                {data.dropIcon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.dropIcon}
                    alt=""
                    className="src"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  "⌄"
                )}
              </span>
            </button>
          </div>
        )}

        {data.details && data.details.length > 0 && (
          <div
            className={`compliance-details ${expanded ? "is-open" : ""}`}
            id="compliance-details"
            aria-hidden={!expanded}
          >
            {data.details.map((item) => (
              <div key={item.number} className="compliance-detail-card">
                <span className="compliance-detail-number">{item.number}</span>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
