"use client";

import React from "react";
import type { PastelPillarsSectionData } from "@/types/content";

const CARD_CLASSES = [
  "product-blue",
  "product-peach",
  "product-purple",
  "product-cyan",
] as const;

export function PastelPillarsSection({
  data,
}: {
  data: PastelPillarsSectionData;
}) {
  return (
    <section id={data.id} className="lab-products">
      <div className="lab-products-container">
        {/* Section Heading */}
        <div className="lab-products-heading">
          <h2>
            {data.titlePrefix} <span>{data.titleHighlight}</span>
          </h2>
          <p>{data.subtitle}</p>
        </div>

        {/* Product Cards */}
        <div className="lab-products-grid">
          {data.items.map((item, idx) => (
            <div
              key={item.id}
              className={`lab-product-card ${
                item.cardClass ?? CARD_CLASSES[idx % CARD_CLASSES.length]
              }`}
            >
              {item.iconImage && (
                <div className="lab-product-icon">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.iconImage} alt={item.title} />
                </div>
              )}

              <h3>{item.title}</h3>
              <p>{item.description}</p>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.decorationImage || "/assets/image/product-bg.png"}
                className="lab-card-decoration"
                alt=""
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
