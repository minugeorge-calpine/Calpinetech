"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ConsultingHubSectionData } from "@/types/content";
import { useTheme } from "@/components/theme/ThemeProvider";

const BENEFIT_ICON_CLASSES = ["icon-blue", "icon-orange", "icon-green"] as const;

const PROCESS_CARD_CLASSES: Record<string, string> = {
  peach: "understand-card",
  blue: "prioritize-card",
  sky: "validate-card",
  green: "plan-card",
};

function BenefitSvg({ index }: { index: number }) {
  switch (index % 3) {
    case 0:
      return (
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            d="M20 5.5H28L29.3 10.1C30.5 10.5 31.7 11 32.8 11.7L37.2 9.8L41.2 16.7L37.6 20C37.9 21.3 38 22.6 38 24C38 25.4 37.9 26.7 37.6 28L41.2 31.3L37.2 38.2L32.8 36.3C31.7 37 30.5 37.5 29.3 37.9L28 42.5H20L18.7 37.9C17.5 37.5 16.3 37 15.2 36.3L10.8 38.2L6.8 31.3L10.4 28C10.1 26.7 10 25.4 10 24C10 22.6 10.1 21.3 10.4 20L6.8 16.7L10.8 9.8L15.2 11.7C16.3 11 17.5 10.5 18.7 10.1Z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(2 0) scale(.92)"
          />
          <circle cx="24" cy="24" r="7" stroke="currentColor" strokeWidth="2.4" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="7" y="23" width="8" height="18" rx="1.5" stroke="currentColor" strokeWidth="2.5" />
          <rect x="20" y="7" width="8" height="34" rx="1.5" stroke="currentColor" strokeWidth="2.5" />
          <rect x="33" y="18" width="8" height="23" rx="1.5" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="24" cy="24" r="17" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="10" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="3" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      );
  }
}

function IndustrySvg({ index }: { index: number }) {
  switch (index % 3) {
    case 0:
      return (
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M27 30L15 17M27 30L43 12M27 30L51 33M27 30L14 46M27 30L44 51" />
            <circle cx="27" cy="30" r="7" />
            <circle cx="12" cy="14" r="5" />
            <circle cx="45" cy="9" r="4" />
            <circle cx="54" cy="33" r="3" />
            <circle cx="12" cy="49" r="4" />
            <circle cx="46" cy="54" r="3" />
          </g>
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M27 6H37L39 13C41 13.7 43 14.6 44.7 15.8L51 13L56 22L51 27C51.5 29 51.5 31 51 33L56 38L51 47L44.7 44.2C43 45.4 41 46.3 39 47L37 54H27L25 47C23 46.3 21 45.4 19.3 44.2L13 47L8 38L13 33C12.5 31 12.5 29 13 27L8 22L13 13L19.3 15.8C21 14.6 23 13.7 25 13Z" />
            <circle cx="32" cy="30" r="9" />
          </g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 11H17L22 43H47C49 43 50 42 51 40L56 24H20" />
            <circle cx="25" cy="52" r="2" />
            <circle cx="47" cy="52" r="2" />
          </g>
        </svg>
      );
  }
}

function ProcessSvg({ index }: { index: number }) {
  switch (index % 4) {
    case 0:
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="13" cy="13" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M20 20L28 28" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M16 4L27 10L16 16L5 10L16 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M5 15L16 21L27 15" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M5 20L16 26L27 20" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="5" y="4" width="20" height="20" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10" y="9" width="18" height="19" rx="3" fill="#E9FCF4" stroke="currentColor" strokeWidth="1.5" />
          <path d="M15 18L18 21L23 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="7" y="4" width="18" height="15" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 19V25M9 25H23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="16" cy="25" r="3" fill="#F3FCE9" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}

function renderWithBreaks(text: string, brClassName?: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br className={brClassName} />}
      {line}
    </React.Fragment>
  ));
}

export function ConsultingHubSection({
  data,
}: {
  data: ConsultingHubSectionData;
}) {
  const { activeTheme } = useTheme();
  const isDefaultEmerald = activeTheme.id === "default";

  const [activeTabId, setActiveTabId] = useState(data.tabs[0]?.id ?? "");
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [isMobileAccordion, setIsMobileAccordion] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [wrapperMinHeight, setWrapperMinHeight] = useState<number | undefined>(
    undefined
  );

  const tabsWrapperRef = useRef<HTMLDivElement>(null);
  const tabsBarRef = useRef<HTMLDivElement>(null);
  const isStickyRef = useRef(false);
  const changeTimerRef = useRef<number | null>(null);
  const serviceTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Sync with ?tab=... query parameter on mount / navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam && data.tabs.some((t) => t.id === tabParam)) {
      setActiveTabId(tabParam);
      setActiveServiceIdx(0);
    }
  }, [data.tabs]);

  // Mobile accordion breakpoint matching consulting.html (max-width: 700px)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 700px)");
    const update = () => setIsMobileAccordion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Sticky consulting hero tabs matching consulting.html (no jitter)
  useEffect(() => {
    const wrapper = tabsWrapperRef.current;
    const tabsEl = tabsBarRef.current;
    if (!wrapper || !tabsEl) return;

    const stickyTop = 125;
    let lastScrollY = window.scrollY;

    const updateHeight = () => {
      setWrapperMinHeight(tabsEl.offsetHeight);
    };
    updateHeight();

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const wrapperTop = wrapper.getBoundingClientRect().top;

      if (wrapperTop >= stickyTop || currentScrollY <= 0) {
        isStickyRef.current = false;
        setIsSticky(false);
        setIsHidden(false);
      } else if (currentScrollY > lastScrollY) {
        isStickyRef.current = true;
        setIsSticky(true);
        setIsHidden(false);
      } else if (currentScrollY < lastScrollY) {
        if (isStickyRef.current) {
          setIsHidden(true);
        }
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener("resize", updateHeight);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("resize", updateHeight);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (changeTimerRef.current !== null) {
        window.clearTimeout(changeTimerRef.current);
      }
    };
  }, []);

  const activeTab =
    data.tabs.find((t) => t.id === activeTabId) ?? data.tabs[0];
  if (!activeTab) return null;

  const activeService =
    activeTab.services[activeServiceIdx] ?? activeTab.services[0];

  const switchTab = (nextTabId: string) => {
    setActiveTabId(nextTabId);
    setActiveServiceIdx(0);
    setIsChanging(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTabId);
      window.history.replaceState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const selectService = (nextIndex: number) => {
    if (nextIndex === activeServiceIdx) return;
    if (changeTimerRef.current !== null) {
      window.clearTimeout(changeTimerRef.current);
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || isMobileAccordion) {
      setActiveServiceIdx(nextIndex);
      setIsChanging(false);
      return;
    }

    setIsChanging(true);
    changeTimerRef.current = window.setTimeout(() => {
      setActiveServiceIdx(nextIndex);
      setIsChanging(false);
    }, 150);
  };

  const handleServiceKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    const total = activeTab.services.length;
    if (total === 0) return;

    let nextIndex = activeServiceIdx;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (activeServiceIdx + 1) % total;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (activeServiceIdx - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    } else {
      return;
    }

    event.preventDefault();
    selectService(nextIndex);
    serviceTabRefs.current[nextIndex]?.focus();
  };

  const servicePanelNode = activeService ? (
    <article
      className={`ai-service-panel ${isChanging ? "is-changing" : ""}`}
      id="service-panel"
      role="tabpanel"
      aria-labelledby={`service-tab-${activeServiceIdx}`}
      tabIndex={0}
    >
      <div className="ai-service-image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          id="aiServiceImage"
          src={activeService.image}
          alt={activeService.imageAlt}
          loading="lazy"
        />
      </div>

      <div className="ai-service-details" id="aiServiceDetails">
        {activeService.steps.map((step) => (
          <div key={step.heading} className="ai-service-step">
            <h3>{step.heading}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>

      <div className="ai-service-takeaway">
        <span>WHAT YOU TAKE AWAY</span>
        <p id="aiServiceTakeaway">{activeService.takeaway}</p>
      </div>
    </article>
  ) : null;

  return (
    <div id={data.id}>
      {/* 1. Consulting Hero + Practice Tabs (consulting.html) */}
      <section
        className="consulting-hero"
        style={
          !isDefaultEmerald
            ? {
                background:
                  "linear-gradient(180deg, var(--theme-accent-soft) 0%, var(--theme-bg) 100%)",
              }
            : undefined
        }
      >
        <div className="consulting-hero-main">
          <div
            ref={tabsWrapperRef}
            className="consulting-tabs-scroll-wrapper"
            style={
              wrapperMinHeight ? { minHeight: `${wrapperMinHeight}px` } : undefined
            }
          >
            <div
              ref={tabsBarRef}
              id="consultingHeroTabs"
              role="tablist"
              aria-label="Consulting Practices"
              className={`consulting-hero-tabs ${isSticky ? "is-sticky" : ""} ${
                isHidden ? "is-hidden" : ""
              }`}
            >
              {data.tabs.map((tab) => {
                const selected = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => switchTab(tab.id)}
                    className={`consulting-hero-tab ${selected ? "active" : ""}`}
                    style={{ cursor: "pointer" }}
                  >
                    {tab.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <h1 className="consulting-hero-title">
            {activeTab.hero.titlePrefix}
            {!activeTab.hero.titleLine2 && (
              <br className="consulting-hero-break" />
            )}{" "}
            <span>{activeTab.hero.titleHighlight}</span>
            {activeTab.hero.titleSuffix && ` ${activeTab.hero.titleSuffix}`}
            {activeTab.hero.titleLine2 && (
              <>
                <br className="consulting-hero-break" />
                {activeTab.hero.titleLine2}
              </>
            )}
          </h1>

          <p className="consulting-hero-description">
            {renderWithBreaks(activeTab.hero.description, "consulting-hero-break")}
          </p>
        </div>
      </section>

      {/* 2. Consulting Benefits Section */}
      <section className="consulting-benefits">
        <div className="consulting-benefits-container">
          {activeTab.benefits.map((benefit, idx) => (
            <article key={benefit.id} className="consulting-benefit-card">
              <div
                className={`consulting-benefit-icon ${
                  BENEFIT_ICON_CLASSES[idx % BENEFIT_ICON_CLASSES.length]
                }`}
              >
                <BenefitSvg index={idx} />
              </div>
              <h3>{renderWithBreaks(benefit.title)}</h3>
              <p>{renderWithBreaks(benefit.description, "benefit-break")}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Tabbed Consulting Services Section */}
      <section className="ai-services-section" id="ai-consulting">
        <div className="ai-services-container">
          {/* LEFT: SERVICE TABS */}
          <div className="ai-services-left">
            <div className="ai-services-heading">
              <h2>
                {activeTab.servicesHeadingLine1} <br />
                <span>{activeTab.servicesHeadingHighlight}</span>
              </h2>
              <p>{activeTab.servicesSubtitle}</p>
            </div>

            <div
              className="ai-services-tabs"
              role="tablist"
              aria-label={`${activeTab.tabLabel} services`}
            >
              {activeTab.services.map((svc, idx) => {
                const selected = idx === activeServiceIdx;
                return (
                  <React.Fragment key={svc.id}>
                    <button
                      ref={(el) => {
                        serviceTabRefs.current[idx] = el;
                      }}
                      id={`service-tab-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-expanded={selected}
                      aria-controls="service-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => selectService(idx)}
                      onKeyDown={handleServiceKeyDown}
                      className={`ai-service-tab ${selected ? "active" : ""}`}
                    >
                      <span>{svc.title}</span>
                      <span className="ai-tab-arrow">↗</span>
                    </button>
                    {isMobileAccordion && selected && servicePanelNode}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* RIGHT: DYNAMIC SERVICE CONTENT (Desktop) */}
          {!isMobileAccordion && servicePanelNode && (
            <div className="ai-services-right">{servicePanelNode}</div>
          )}
        </div>
      </section>

      {/* 4. Dark Industry Use Cases Section */}
      <section className="ai-industry-section" id="ai-industries">
        <div className="ai-industry-container">
          <h2 className="ai-industry-heading">
            {activeTab.industries.titlePrefix}{" "}
            <span>{activeTab.industries.titleHighlight}</span>{" "}
            {activeTab.industries.titleSuffix}
          </h2>

          <div className="ai-industry-grid">
            {activeTab.industries.cards.map((card, idx) => (
              <article key={card.id} className="ai-industry-card">
                <div className="ai-industry-icon">
                  <IndustrySvg index={idx} />
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <Link href="/case-study" className="ai-industry-link">
                  View Case study <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. A Clear Way Forward Section */}
      <section className="clear-way-section">
        <div className="clear-way-container">
          <h2 className="clear-way-heading">
            {activeTab.process.titlePrefix}{" "}
            <span>{activeTab.process.titleHighlight}</span>
            {activeTab.process.titleSuffix &&
              ` ${activeTab.process.titleSuffix}`}
          </h2>

          <div className="clear-way-content">
            {/* LEFT: PROCESS CARDS */}
            <div className="clear-way-steps">
              {activeTab.process.steps.map((step, idx) => (
                <article
                  key={step.id}
                  className={`clear-way-card ${
                    PROCESS_CARD_CLASSES[step.tint] ?? "plan-card"
                  }`}
                >
                  <div className="clear-way-icon">
                    <ProcessSvg index={idx} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{renderWithBreaks(step.description)}</p>
                </article>
              ))}
            </div>

            {/* RIGHT: TAKEAWAYS */}
            <aside className="clear-way-takeaways">
              <h3>{activeTab.process.takeawaysTitle}</h3>
              <ul>
                {activeTab.process.takeaways.map((item) => (
                  <li key={item}>
                    <span className="takeaway-check">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* 6. Related Consulting Section */}
      {activeTab.relatedTabs.length > 0 && (
        <section className="related-consulting-section">
          <div className="related-consulting-container">
            <h2 className="related-consulting-heading">Related Consulting</h2>
            <div className="related-consulting-grid">
              {activeTab.relatedTabs.map((rel) => (
                <button
                  key={rel.tabId}
                  type="button"
                  onClick={() => switchTab(rel.tabId)}
                  className="related-consulting-card"
                  style={{ textAlign: "left", cursor: "pointer" }}
                >
                  <h3>{rel.title}</h3>
                  <p>{rel.description}</p>
                  <span className="related-consulting-link">
                    {rel.linkLabel} <span aria-hidden="true">→</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
