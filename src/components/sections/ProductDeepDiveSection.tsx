"use client";

import React, { useState } from "react";
import type { ProductDeepDiveSectionData } from "@/types/content";

export function ProductDeepDiveSection({
  data,
}: {
  data: ProductDeepDiveSectionData;
}) {
  const [productIdx, setProductIdx] = useState(0);
  const [tabIdx, setTabIdx] = useState(0);

  const product = data.items[productIdx] ?? data.items[0];
  if (!product) return null;

  const activeTab = product.tabs[tabIdx] ?? product.tabs[0];
  const restLines = data.titleRest.split("\n");

  const metricsToShow = activeTab?.metrics ?? product.metrics ?? [];

  return (
    <section className="product-showcase" id={data.id}>
      <div className="product-showcase-container">
        {/* Section introduction */}
        <div className="product-showcase-intro">
          <h2>
            <span>{data.titleHighlight}</span>{" "}
            {restLines.map((line, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </React.Fragment>
            ))}
          </h2>
          <p>{data.subtitle}</p>
        </div>

        {/* Main showcase */}
        <div className="product-showcase-layout">
          <div className="product-showcase-info">
            {/* Product selector */}
            <div
              className="product-selector"
              role="tablist"
              aria-label="Choose a product"
            >
              {data.items.map((item, idx) => {
                const selected = idx === productIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-product={item.id}
                    onClick={() => {
                      setProductIdx(idx);
                      setTabIdx(0);
                    }}
                    className={`product-tab ${selected ? "active" : ""}`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            <span className="product-index" id="productIndex">
              {product.number}
            </span>
            <h3 id="productName">{product.name}</h3>
            <p className="product-category" id="productCategory">
              {product.eyebrow}
            </p>
            <p className="product-description" id="productDescription">
              {product.summary}
            </p>
            <div className="product-tags" id="productTags">
              {product.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            {product.ctaHref && (
              <div style={{ marginTop: "24px" }}>
                <a
                  href={product.ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  {product.ctaLabel ?? "Visit Product ↗"}
                </a>
              </div>
            )}
          </div>

          {/* Interactive dashboard */}
          <div className="product-dashboard" id="productDashboard">
            <div className="dashboard-topbar">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image}
                alt={product.alt}
                className="dashboard-preview-image"
              />
            </div>

            <div
              className="dashboard-tabs"
              role="tablist"
              aria-label="Product dashboard sections"
            >
              {product.tabs.map((tab, idx) => {
                const active = idx === tabIdx;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-panel={tab.id}
                    onClick={() => setTabIdx(idx)}
                    className={`dashboard-tab ${active ? "active" : ""}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab && (
              <div
                className="dashboard-content"
                id="dashboardContent"
                role="tabpanel"
                aria-live="polite"
              >
                <h4 className="dashboard-panel-heading">{activeTab.heading}</h4>
                {activeTab.body && (
                  <p className="dashboard-panel-description">{activeTab.body}</p>
                )}

                {activeTab.highlights && activeTab.highlights.length > 0 ? (
                  <div className="dashboard-highlights">
                    <h5>Key Highlights</h5>
                    <ul>
                      {activeTab.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : activeTab.features && activeTab.features.length > 0 ? (
                  <div className="dashboard-feature-list">
                    {activeTab.features.map((feat) => (
                      <div key={feat.title} className="dashboard-feature">
                        <strong>{feat.title}</strong>
                        <span>{feat.description}</span>
                      </div>
                    ))}
                  </div>
                ) : activeTab.steps && activeTab.steps.length > 0 ? (
                  <div className="dashboard-usecase-list">
                    {activeTab.steps.map((step) => (
                      <div key={step.number} className="dashboard-usecase-item">
                        <span className="dashboard-usecase-number">
                          {step.number}
                        </span>
                        <div>
                          <strong>{step.title}</strong>
                          <p>{step.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard-metrics">
                    {metricsToShow.map((metric) => (
                      <div key={metric.label} className="dashboard-metric">
                        <strong>{metric.value}</strong>
                        <span>{metric.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
