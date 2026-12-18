"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

const JOURNEY_ITEMS = [
  {
    year: "2003",
    eyebrow: "THE BEGINNING",
    shortLabel: "The beginning",
    image: "/assets/image/about-slide-img.png",
    alt: "Calpine's early office in 2003",
    description:
      "Founded in 2003 in Cochin, Calpine Group is a global technology partner with development centers, an innovation lab, and offices in the US and Australia, delivering end-to-end solutions for businesses worldwide.",
  },
  {
    year: "2010",
    eyebrow: "GROWING OUR CRAFT",
    shortLabel: "Growing our craft",
    image: "/assets/image/about-slide-img.png",
    alt: "Calpine's growth in 2010",
    description:
      "We expanded our capabilities, strengthened our engineering expertise, and continued building dependable technology solutions for our clients.",
  },
  {
    year: "2016",
    eyebrow: "EXPANDING POSSIBILITIES",
    shortLabel: "Expanding possibilities",
    image: "/assets/image/about-slide-img.png",
    alt: "Calpine's expansion in 2016",
    description:
      "Our journey continued with broader capabilities, new opportunities, and a stronger commitment to solving complex business challenges.",
  },
  {
    year: "2019",
    eyebrow: "BUILDING FOR COMPLEXITY",
    shortLabel: "Building for complexity",
    image: "/assets/image/about-slide-img.png",
    alt: "Calpine in 2019",
    description:
      "We continued to grow our technical capabilities and deliver solutions designed for increasingly complex business needs.",
  },
  {
    year: "Today",
    eyebrow: "WHAT COMES NEXT",
    shortLabel: "A growing future",
    image: "/assets/image/about-slide-img.png",
    alt: "Calpine today",
    description:
      "We bring engineering, design, AI, and domain expertise together to create meaningful technology solutions.",
  },
];

type GalleryKey = "life" | "csr" | "events";

const GALLERY_TABS: { key: GalleryKey; id: string; label: string }[] = [
  { key: "life", id: "people-tab-life", label: "Life at Calpine" },
  { key: "csr", id: "people-tab-csr", label: "CSR Activities" },
  { key: "events", id: "people-tab-events", label: "Public Events" },
];

const GALLERY_DATA: Record<
  GalleryKey,
  {
    main: { src: string; alt: string };
    middleTop: { src: string; alt: string };
    middleBottom: { src: string; alt: string };
    last: { src: string; alt: string };
  }
> = {
  life: {
    main: { src: "/assets/image/team-img.png", alt: "Calpine team gathering" },
    middleTop: {
      src: "/assets/image/football.png",
      alt: "Calpine team activity",
    },
    middleBottom: {
      src: "/assets/image/cricket.png",
      alt: "Calpine colleagues participating in sports",
    },
    last: {
      src: "/assets/image/family-bash.png",
      alt: "Calpine community event",
    },
  },
  csr: {
    main: {
      src: "/assets/image/csrone.png",
      alt: "Calpine community outreach",
    },
    middleTop: {
      src: "/assets/image/csr-two.png",
      alt: "Community volunteering",
    },
    middleBottom: {
      src: "/assets/image/csr-three.png",
      alt: "Calpine social responsibility activity",
    },
    last: { src: "/assets/image/csr-four.png", alt: "Community event" },
  },
  events: {
    main: {
      src: "/assets/image/family-bash.png",
      alt: "Calpine public event",
    },
    middleTop: {
      src: "/assets/image/team-img.png",
      alt: "Calpine event participants",
    },
    middleBottom: {
      src: "/assets/image/football.png",
      alt: "Calpine group activity",
    },
    last: { src: "/assets/image/cricket.png", alt: "Calpine celebration" },
  },
};

export function AboutUsPageContent() {
  const [journeyIdx, setJourneyIdx] = useState(0);
  const [trackOffset, setTrackOffset] = useState(0);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  const [activeGallery, setActiveGallery] = useState<GalleryKey>("life");
  const [isChanging, setIsChanging] = useState(false);
  const changeTimerRef = useRef<number | null>(null);
  const galleryTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const computeOffset = () => {
      const firstCard = cardRefs.current[0];
      const activeCard = cardRefs.current[journeyIdx];
      if (firstCard && activeCard) {
        setTrackOffset(activeCard.offsetLeft - firstCard.offsetLeft);
      }
    };
    computeOffset();
    window.addEventListener("resize", computeOffset);
    return () => window.removeEventListener("resize", computeOffset);
  }, [journeyIdx]);

  useEffect(() => {
    return () => {
      if (changeTimerRef.current !== null) {
        window.clearTimeout(changeTimerRef.current);
      }
    };
  }, []);

  const switchGallery = (key: GalleryKey) => {
    if (key === activeGallery) return;
    setIsChanging(true);
    if (changeTimerRef.current !== null) {
      window.clearTimeout(changeTimerRef.current);
    }
    changeTimerRef.current = window.setTimeout(() => {
      setActiveGallery(key);
      setIsChanging(false);
    }, 180);
  };

  const handleGalleryKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (event.key === "ArrowRight") {
      nextIdx = (idx + 1) % GALLERY_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (idx - 1 + GALLERY_TABS.length) % GALLERY_TABS.length;
    } else {
      return;
    }
    event.preventDefault();
    galleryTabRefs.current[nextIdx]?.focus();
    switchGallery(GALLERY_TABS[nextIdx].key);
  };

  const currentGallery = GALLERY_DATA[activeGallery];

  return (
    <>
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
          <span className="about-calpine-eyebrow">ABOUT CALPINE</span>

          <h1>
            Rooted in Kerala. <span>23 Years of Excellence</span>
          </h1>

          <p>
            Calpine is a technology company founded in 2003, bringing together
            software engineering, design, AI and domain expertise to solve
            complex business problems.
          </p>
        </div>
      </section>

      {/* Company Statistics */}
      <section className="about-calpine-stats">
        <div className="about-calpine-stats-container">
          <div className="about-calpine-stat">
            <h2>23+</h2>
            <p>Years of experience</p>
          </div>

          <div className="about-calpine-stat">
            <h2>300+</h2>
            <p>Projects delivered</p>
          </div>

          <div className="about-calpine-stat">
            <h2>50+</h2>
            <p>Global clients</p>
          </div>

          <div className="about-calpine-stat">
            <h2>3</h2>
            <p>Countries</p>
          </div>
        </div>
      </section>

      {/* Company Journey Section */}
      <section className="journey-section" id="our-journey">
        <div className="journey-container">
          <h2 className="journey-title">Our journey</h2>

          {/* Journey cards */}
          <div className="journey-slider">
            <div
              className="journey-track"
              id="journeyTrack"
              style={{ transform: `translateX(-${trackOffset}px)` }}
            >
              {JOURNEY_ITEMS.map((item, idx) => {
                const isActive = idx === journeyIdx;
                return (
                  <article
                    key={item.year}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className={`journey-card ${isActive ? "active" : ""}`}
                    data-index={idx}
                    aria-hidden={!isActive}
                  >
                    <div className="journey-card-image">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.alt} />
                    </div>
                    <div className="journey-card-content">
                      <h3>{item.year}</h3>
                      <span className="journey-eyebrow">{item.eyebrow}</span>
                      <span className="journey-accent" />
                      <p>{item.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Timeline */}
          <div className="journey-timeline" id="journeyTimeline">
            {JOURNEY_ITEMS.map((item, idx) => {
              const isActive = idx === journeyIdx;
              return (
                <button
                  key={item.year}
                  className={`journey-year ${isActive ? "active" : ""}`}
                  type="button"
                  data-index={idx}
                  aria-label={`View ${item.year}: ${item.shortLabel}`}
                  aria-pressed={isActive}
                  onClick={() => setJourneyIdx(idx)}
                >
                  <span className="journey-dot" />
                  <span className="journey-year-label">{item.year}</span>
                  <span className="journey-year-description">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Navigation buttons */}
          <div className="journey-controls">
            <button
              className="journey-arrow"
              id="journeyPrev"
              type="button"
              aria-label="Previous milestone"
              disabled={journeyIdx === 0}
              onClick={() => setJourneyIdx((i) => Math.max(0, i - 1))}
            >
              ←
            </button>

            <button
              className="journey-arrow"
              id="journeyNext"
              type="button"
              aria-label="Next milestone"
              disabled={journeyIdx === JOURNEY_ITEMS.length - 1}
              onClick={() =>
                setJourneyIdx((i) => Math.min(JOURNEY_ITEMS.length - 1, i + 1))
              }
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* Chairman's Message */}
      <section className="chairman-message">
        <div className="chairman-container">
          <p className="chairman-quote">
            At Calpine, we bring curious minds together to solve meaningful
            problems.{" "}
            <span>
              As we grow, our focus stays simple: build technology that helps
              people and businesses move forward.
            </span>
          </p>

          <div className="chairman-author">
            <p className="chairman-name">— Jijo G John</p>
            <p className="chairman-role">Chairman &amp; CEO</p>
          </div>
        </div>
      </section>

      {/* People Gallery */}
      <section className="people-gallery" id="people-gallery">
        <div className="people-gallery-container">
          <div className="people-gallery-heading">
            <h2>
              Rooted in Kerala
              <br />
              Connected by our people.
            </h2>

            <p>
              Different perspectives make our work stronger.
              <br />
              Discover the people, culture and community behind Calpine.
            </p>
          </div>

          {/* Tabs */}
          <div
            className="people-gallery-tabs"
            role="tablist"
            aria-label="Calpine community gallery"
          >
            {GALLERY_TABS.map((tab, idx) => {
              const isActive = tab.key === activeGallery;
              return (
                <button
                  key={tab.key}
                  ref={(el) => {
                    galleryTabRefs.current[idx] = el;
                  }}
                  className={`people-gallery-tab ${isActive ? "active" : ""}`}
                  id={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="people-gallery-panel"
                  tabIndex={isActive ? 0 : -1}
                  data-gallery={tab.key}
                  onClick={() => switchGallery(tab.key)}
                  onKeyDown={(e) => handleGalleryKeyDown(e, idx)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Image Gallery */}
          <div
            className={`people-gallery-grid ${isChanging ? "is-changing" : ""}`}
            id="people-gallery-panel"
            role="tabpanel"
            aria-labelledby={`people-tab-${activeGallery}`}
          >
            <div className="people-gallery-image people-gallery-main">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentGallery.main.src}
                alt={currentGallery.main.alt}
                loading="lazy"
              />
            </div>

            <div className="people-gallery-middle">
              <div className="people-gallery-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentGallery.middleTop.src}
                  alt={currentGallery.middleTop.alt}
                  loading="lazy"
                />
              </div>

              <div className="people-gallery-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentGallery.middleBottom.src}
                  alt={currentGallery.middleBottom.alt}
                  loading="lazy"
                />
              </div>
            </div>

            <div className="people-gallery-image people-gallery-last">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentGallery.last.src}
                alt={currentGallery.last.alt}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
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
