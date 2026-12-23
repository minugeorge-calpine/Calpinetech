"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavigationConfig } from "@/types/content";
import { useTheme } from "@/components/theme/ThemeProvider";
import { DynamicIcon } from "@/components/ui/Icon";

type MenuItem = { title: string; desc: string; href?: string };
type MenuCta = {
  title: string;
  description: string;
  buttonLabel: string;
  href: string;
};

const DEFAULT_MENU_CTA: MenuCta = {
  title: "Your next innovation starts here.",
  description: "Let's turn your ideas into impactful digital solutions.",
  buttonLabel: "Talk to Our Team",
  href: "/contact",
};

const MENU_PANELS: {
  id: string;
  label: string;
  title: string;
  description: string;
  col1: MenuItem[];
  col2: MenuItem[];
  cta?: MenuCta;
}[] = [
  {
    id: "process",
    label: "Process",
    title: "Process",
    description:
      "How we bring strategy, AI, engineering and design together to solve real-world challenges.",
    col1: [
      { title: "Discover", desc: "Research, business analysis and strategic vision.", href: "/our-process?tab=discover" },
      { title: "Strategize with AI", desc: "AI roadmaps, intelligent solutions and automation strategies.", href: "/our-process?tab=strategize" },
      { title: "Design & Prototype", desc: "User-centric design, rapid prototyping and validation.", href: "/our-process?tab=design" },
    ],
    col2: [
      { title: "Build with AI", desc: "AI-powered applications, agentic systems and scalable solutions.", href: "/our-process?tab=build" },
      { title: "Test & Validate", desc: "Quality assurance, performance testing and continuous improvement.", href: "/our-process?tab=validate" },
    ],
  },
  {
    id: "case-studies",
    label: "Case Studies",
    title: "Case Studies",
    description:
      "Explore how we turn complex challenges into practical solutions through technology, engineering and innovation.",
    col1: [
      { title: "Client Success Stories", desc: "Real-world projects demonstrating measurable business impact.", href: "/case-study" },
      { title: "AI Implementations", desc: "Explore how AI transforms workflows and business operations.", href: "/case-study" },
      { title: "Engineering Solutions", desc: "Practical engineering solutions built to solve complex challenges.", href: "/case-study" },
    ],
    col2: [
      { title: "Digital Transformation", desc: "Modernizing systems, processes and digital experiences.", href: "/case-study" },
      { title: "Industry Applications", desc: "Technology-driven solutions across diverse industries.", href: "/case-study" },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    title: "Insights",
    description:
      "Perspectives, ideas and innovations shaping the future of technology and business.",
    col1: [
      { title: "AI & Innovation", desc: "Exploring AI, GenAI and emerging intelligent technologies.", href: "/insights/ai-innovation" },
      { title: "Engineering Excellence", desc: "Modern approaches to building scalable software.", href: "/insights/engineering-excellence" },
      { title: "Product & Design", desc: "Creating meaningful digital products and experiences.", href: "/insights/product-design" },
    ],
    col2: [
      { title: "Technology Trends", desc: "Insights into technologies transforming industries.", href: "/insights/technology-trends" },
      { title: "Digital Transformation", desc: "Strategies for evolving businesses through technology.", href: "/insights/digital-transformation" },
    ],
    cta: {
      title: "Stay ahead of what's next.",
      description: "Discover fresh perspectives and ideas that inspire innovation.",
      buttonLabel: "Explore Our Insights",
      href: "/insights",
    },
  },
  {
    id: "about",
    label: "About",
    title: "About",
    description:
      "How we bring consulting, AI, engineering and design together to solve real problems.",
    col1: [
      { title: "Who We Are", desc: "A technology and innovation partner helping businesses transform ideas into practical, scalable solutions.", href: "/about" },
      { title: "Our Expertise", desc: "Consulting, AI, software engineering, life sciences, and digital product innovation.", href: "/about" },
      { title: "Careers", desc: "Join a collaborative team exploring new technologies and building what's next.", href: "/openings" },
    ],
    col2: [
      { title: "What Drives Us", desc: "Curiosity, collaboration, and a commitment to solving problems that matter.", href: "/about" },
      { title: "Our Approach", desc: "Understand the challenge, explore possibilities, build thoughtfully, and deliver measurable value.", href: "/about" },
      { title: "Our Culture", desc: "A culture of continuous learning, shared ownership, and purposeful innovation.", href: "/about" },
    ],
  },
  {
    id: "talk",
    label: "Let's Talk",
    title: "Let's Talk",
    description:
      "Have a challenge to solve or an idea to explore? Let's connect the right expertise to your next opportunity.",
    col1: [
      { title: "Start a Project", desc: "Discuss your goals and explore how we can help bring your next idea to life.", href: "/contact" },
      { title: "AI & Technology Consulting", desc: "Explore AI adoption, intelligent automation, and technology-led transformation.", href: "/contact" },
    ],
    col2: [
      { title: "Partnerships", desc: "Build new opportunities through collaboration, shared expertise, and long-term partnerships.", href: "/contact" },
    ],
  },
];

export function Header({ config }: { config: NavigationConfig }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePanel, setActivePanel] = useState("process");
  const [navbarHidden, setNavbarHidden] = useState(false);
  const { activeTheme, enableDecorations } = useTheme();

  const showFestiveBanner =
    enableDecorations &&
    activeTheme.decorations.type !== "none" &&
    Boolean(activeTheme.decorations.bannerText);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= 20) {
        setNavbarHidden(false);
      } else if (y > lastY) {
        setNavbarHidden(true);
      } else {
        setNavbarHidden(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const currentPanel =
    MENU_PANELS.find((p) => p.id === activePanel) ?? MENU_PANELS[0];

  const isHome = pathname === "/";

  return (
    <>
      {showFestiveBanner && (
        <div
          className="fixed inset-x-0 top-0 z-[100002] px-4 py-1 text-center text-xs font-medium text-white"
          style={{
            background: `linear-gradient(90deg, var(--theme-hero-from), var(--theme-primary), var(--theme-hero-from))`,
          }}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-2">
            {activeTheme.decorations.badgeIcon && (
              <DynamicIcon
                name={activeTheme.decorations.badgeIcon}
                className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent)]"
              />
            )}
            <span>{activeTheme.decorations.bannerText}</span>
          </div>
        </div>
      )}

      <header
        id={!isHome ? "inner-page-navbar" : undefined}
        className={`navbar ${navbarHidden ? "navbar-hidden" : ""}`}
        style={showFestiveBanner ? { top: "34px" } : undefined}
      >
        <Link href="/" className="logo" aria-label="Calpine Home">
          <span className="logo-mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.brand.logoPath}
              alt={config.brand.logoAlt}
              className="src"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = "1";
                  img.src = "/images/calpine-logo.png";
                }
              }}
            />
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {config.headerLinks.map((item) => {
            const baseHref = item.href.split("#")[0];
            const isActive = baseHref !== "/" && pathname.startsWith(baseHref);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={isActive ? "active" : ""}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <Link href={config.headerCta.href} className="talk-btn btn-primary">
            {config.headerCta.label}
          </Link>

          <div className="nav-actions">
            <button
              className="menu-btn"
              id="calpineMenuOpen"
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              suppressHydrationWarning
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-menu-2"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M4 6l16 0" />
                <path d="M4 12l16 0" />
                <path d="M4 18l16 0" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Calpine Menu Overlay */}
      <div
        className={`calpine-menu-overlay ${menuOpen ? "is-open" : ""}`}
        id="calpineMenuOverlay"
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="calpine-menu">
          <aside className="calpine-menu-sidebar">
            {MENU_PANELS.map((panel) => (
              <button
                key={panel.id}
                type="button"
                className={`calpine-menu-item ${
                  activePanel === panel.id ? "active" : ""
                }`}
                onClick={() => setActivePanel(panel.id)}
              >
                <span>{panel.label}</span>
                <span className="menu-arrow">›</span>
              </button>
            ))}
          </aside>

          <main className="calpine-menu-content">
            <button
              className="calpine-menu-close"
              id="calpineMenuClose"
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            >
              <span />
              <span />
            </button>

            <section className="calpine-menu-panel active">
              <div className="menu-heading">
                <h2>{currentPanel.title}</h2>
                <p>{currentPanel.description}</p>
              </div>
              <div className="menu-divider" />
              <div className="process-grid">
                <div className="process-column">
                  {currentPanel.col1.map((item) =>
                    item.href ? (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                      >
                        <div className="process-item">
                          <h3>{item.title}</h3>
                          <p>{item.desc}</p>
                        </div>
                      </Link>
                    ) : (
                      <div key={item.title} className="process-item">
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                      </div>
                    )
                  )}
                </div>
                <div className="process-column">
                  {currentPanel.col2.map((item) =>
                    item.href ? (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                      >
                        <div className="process-item">
                          <h3>{item.title}</h3>
                          <p>{item.desc}</p>
                        </div>
                      </Link>
                    ) : (
                      <div key={item.title} className="process-item">
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                      </div>
                    )
                  )}
                </div>
              </div>

              <section className="menu-bottom-cta">
                <div className="menu-bottom-cta-content">
                  <div className="menu-bottom-cta-text">
                    <h3>{(currentPanel.cta ?? DEFAULT_MENU_CTA).title}</h3>
                    <p>{(currentPanel.cta ?? DEFAULT_MENU_CTA).description}</p>
                    <Link
                      href={(currentPanel.cta ?? DEFAULT_MENU_CTA).href}
                      className="btn-primary"
                      onClick={() => setMenuOpen(false)}
                    >
                      {(currentPanel.cta ?? DEFAULT_MENU_CTA).buttonLabel}
                    </Link>
                  </div>
                  <div className="menu-bottom-cta-visual">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/image/cta-bg.png"
                      alt=""
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                </div>
              </section>
            </section>
          </main>
        </div>
      </div>
    </>
  );
}
