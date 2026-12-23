"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type {
  OurProcessContent,
  ProcessSplitHeading,
} from "@/types/process";

function renderHeading(h: ProcessSplitHeading) {
  return (
    <>
      {h.before}
      {h.highlight ? (h.breakBeforeHighlight ? <br /> : " ") : null}
      {h.highlight ? <span>{h.highlight}</span> : null}
      {h.after ? ` ${h.after}` : null}
    </>
  );
}

export function OurProcessClient({ data }: { data: OurProcessContent }) {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const validIds = data.tabs.map((t) => t.id);
  const initialTab =
    tabParam && validIds.includes(tabParam) ? tabParam : data.tabs[0]?.id ?? "discover";

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (tabParam && validIds.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam, validIds]);

  const selectTab = (id: string, moveFocus = false) => {
    setActiveTab(id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", id);
      window.history.replaceState({}, "", url.toString());
    }
    if (moveFocus) {
      const idx = data.tabs.findIndex((t) => t.id === id);
      if (idx >= 0) tabRefs.current[idx]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      next = (index + 1) % data.tabs.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      next = (index - 1 + data.tabs.length) % data.tabs.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = data.tabs.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    selectTab(data.tabs[next].id, true);
  };

  return (
    <main className="process-page">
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
          <span className="about-calpine-eyebrow">{data.hero.eyebrow}</span>
          <h1>{renderHeading(data.hero.heading)}</h1>
          <p>{data.hero.description}</p>

          <nav
            className="process-tabs"
            role="tablist"
            aria-label="Process phases"
          >
            {data.tabs.map((tab, index) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  className={`process-tab ${isActive ? "active" : ""}`}
                  id={`tab-${tab.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  data-tab={tab.id}
                  onClick={() => selectTab(tab.id, false)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  suppressHydrationWarning
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Tab Panels */}
      <div className="process-content">
        {data.tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <section
              key={tab.id}
              className={`process-tab-panel ${isActive ? "active" : ""}`}
              id={`panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab.id}`}
              data-tab-panel={tab.id}
              hidden={!isActive}
            >
              {/* Discovery / Overview Layout */}
              <section className="discovery-layout">
                <div className="discovery-copy">
                  <header className="process-section-heading">
                    <h2>{renderHeading(tab.discovery.heading)}</h2>
                  </header>
                  <p>{tab.discovery.intro}</p>

                  <header className="process-section-heading process-subheading">
                    <h3>{tab.discovery.subheading}</h3>
                    <p>{tab.discovery.subdescription}</p>
                  </header>

                  <div className="discovery-check-grid">
                    {tab.discovery.checks.map((check) => (
                      <article key={check.title} className="discovery-check">
                        <h3>{check.title}</h3>
                        <ul>
                          {check.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="discovery-visual">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tab.discovery.image}
                    alt={tab.discovery.imageAlt}
                    loading="lazy"
                  />
                </div>
              </section>

              {/* Business Before / Audit & Deliverables */}
              <section className="business-before-section">
                <header className="process-section-heading">
                  <h2>{renderHeading(tab.audit.heading)}</h2>
                  <p>{tab.audit.subtitle}</p>
                </header>

                <div className="business-audit-grid">
                  {tab.audit.cards.map((card) => (
                    <article key={card.title} className="business-audit-card">
                      <h3>{card.title}</h3>
                      <p>{card.description}</p>
                    </article>
                  ))}
                </div>

                <div className="deliverables">
                  <h3>{tab.audit.deliverablesTitle}</h3>
                  <div className="deliverable-tags">
                    {tab.audit.deliverables.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </section>

              {/* Strategy Section */}
              <section
                className="strategy-section"
                id={tab.strategy.sectionId}
              >
                <header className="process-section-heading">
                  <h2>{renderHeading(tab.strategy.heading)}</h2>
                  <p>{tab.strategy.subtitle}</p>
                </header>

                <div className="strategy-grid">
                  {tab.strategy.cards.map((card) => (
                    <article key={card.title} className="strategy-card">
                      <div className={`strategy-icon ${card.iconVariant}`}>
                        <svg
                          viewBox="0 0 48 48"
                          dangerouslySetInnerHTML={{ __html: card.svgInner }}
                        />
                      </div>
                      <h3>{card.title}</h3>
                      <p>{card.description}</p>
                    </article>
                  ))}
                </div>
              </section>

              {/* Bottom CTA */}
              <section className="build-section">
                <div className="build-container">
                  <div className="build-heading">
                    <h2>{renderHeading(tab.cta.heading)}</h2>
                  </div>

                  <div className="build-card">
                    <div className="build-card-content">
                      <div className="build-eyebrow">{tab.cta.eyebrow}</div>
                      <h3>{tab.cta.headline}</h3>
                      {tab.cta.description ? (
                        <p>{tab.cta.description}</p>
                      ) : null}
                      <Link
                        href={tab.cta.buttonHref || "/contact"}
                        className="btn-primary"
                      >
                        <span>{tab.cta.buttonLabel}</span>
                        <span className="build-arrow">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            </section>
          );
        })}
      </div>
    </main>
  );
}
