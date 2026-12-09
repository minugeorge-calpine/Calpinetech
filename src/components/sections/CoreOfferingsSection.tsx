"use client";

import React from "react";
import Link from "next/link";
import type { CoreOfferingItem, CoreOfferingsSectionData } from "@/types/content";
import { DynamicIcon } from "@/components/ui/Icon";

export function CoreOfferingsSection({
  data,
}: {
  data: CoreOfferingsSectionData;
}) {
  const renderCard = (item: CoreOfferingItem) => {
    const content = (
      <>
        <div className="card-icon">
          {item.iconImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.iconImage}
              alt={item.title}
              className="src"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <DynamicIcon name={item.icon} className="h-10 w-10" />
          )}
        </div>

        <h3>
          {item.title}
          {item.titleLine2 && (
            <>
              <br />
              {item.titleLine2}
            </>
          )}
        </h3>

        <p>{item.description}</p>

        {item.decorationImage && (
          <div className={`card-decoration ${item.decorationClass ?? ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.decorationImage}
              alt=""
              className="src"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}
      </>
    );

    return (
      <div
        key={item.id}
        className={`offering-card ${item.cardClass ?? "card-ai"}`}
      >
        {item.href ? <Link href={item.href}>{content}</Link> : content}
      </div>
    );
  };

  return (
    <section id={data.id} className="solutions-section">
      <div className="section-heading">
        <h2>
          {data.introLine1}
          <br />
          {data.introLine2} <span>{data.introHighlight}</span>
        </h2>
        <p>{data.introSubtitle}</p>
      </div>

      <section className="offering-section">
        <div className="offering-grid">
          <div className="offering-intro">
            <div className="offering-intro-text">
              <h2>
                {data.headingLine1}{" "}
                <span className="gradient">{data.headingHighlight}</span>
              </h2>
              <p className="whitespace-pre-line">{data.headingSubtitle}</p>
            </div>

            {data.introArtImage && (
              <div className="offering-intro-art">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.introArtImage}
                  alt=""
                  className="src"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}
          </div>

          {data.items.map((item) => renderCard(item))}
        </div>
      </section>
    </section>
  );
}
