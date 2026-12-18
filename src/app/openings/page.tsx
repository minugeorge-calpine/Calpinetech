"use client";

import React, { useState } from "react";
import Link from "next/link";

const OPENINGS = [
  {
    id: "senior-software-engineer",
    profession: "engineering",
    team: "platform",
    location: "remote-us",
    title: "Senior Software Engineer",
    tag: "FULL-TIME",
    hot: false,
    teamLabel: "Platform Architecture",
    experience: "3+ years",
    salary: "$130k — $170k",
    locationLabel: "Remote / US",
    posted: "Posted 3 days ago",
  },
  {
    id: "ai-ml-research-engineer",
    profession: "research",
    team: "ai-lab",
    location: "kochi",
    title: "AI / ML Research Engineer",
    tag: "HOT ROLE",
    hot: true,
    teamLabel: "Applied AI Lab",
    experience: "4+ years",
    salary: "$150k — $210k",
    locationLabel: "Hybrid / Kochi & Trivandrum",
    posted: "Posted 5 days ago",
  },
  {
    id: "senior-product-designer",
    profession: "design",
    team: "product",
    location: "remote-global",
    title: "Senior Product Designer (UI/UX)",
    tag: "DESIGN SYSTEMS",
    hot: false,
    teamLabel: "Product Design",
    experience: "3+ years",
    salary: "$120k — $160k",
    locationLabel: "Remote / Global",
    posted: "Posted 6 days ago",
  },
  {
    id: "enterprise-solutions-consultant",
    profession: "consulting",
    team: "advisory",
    location: "australia",
    title: "Enterprise Solutions Consultant",
    tag: "STRATEGY",
    hot: false,
    teamLabel: "Client Advisory",
    experience: "4+ years",
    salary: "$135k — $175k",
    locationLabel: "Australia / Glen Waverley, VIC",
    posted: "Posted 8 days ago",
  },
];

export default function OpeningsPage() {
  const [profession, setProfession] = useState("all");
  const [team, setTeam] = useState("all");
  const [location, setLocation] = useState("all");

  const filtered = OPENINGS.filter(
    (job) =>
      (profession === "all" || job.profession === profession) &&
      (team === "all" || job.team === team) &&
      (location === "all" || job.location === location)
  );

  return (
    <>
      {/* Hero Section */}
      <section className="products-hero">
        <div className="products-hero-container">
          <span className="about-calpine-eyebrow">Careers</span>

          <h1 className="products-hero-title">Join our team</h1>

          <p className="products-hero-description">
            Join a team of curious thinkers, creative problem-solvers, and
            technology
            <br className="products-desktop-break" /> experts shaping meaningful
            solutions for a changing world.
          </p>

          <div className="products-hero-actions">
            <a href="#current-openings" className="products-btn-primary">
              Explore Open Roles <span aria-hidden="true">→</span>
            </a>

            <Link href="/contact" className="products-btn-secondary">
              Talk to Our Team
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Calpine */}
      <section className="calpine-why-section">
        <div className="calpine-why-container">
          <div className="calpine-why-header">
            <h2>
              Why Professionals <span>Choose Calpine</span>
            </h2>
          </div>

          <div className="calpine-why-grid">
            <article className="calpine-why-card calpine-why-blue">
              <h3>
                Meaningful
                <br />
                Engineering
              </h3>
              <p>
                Work on critical AI, enterprise systems, and digital
                architectures that solve genuine, large-scale problems.
              </p>
            </article>

            <article className="calpine-why-card calpine-why-peach">
              <h3>
                Continuous
                <br />
                Learning
              </h3>
              <p>
                Dedicated stipends, structured mentorship, and regular Hack Labs
                to prototype with bleeding-edge technologies.
              </p>
            </article>

            <article className="calpine-why-card calpine-why-purple">
              <h3>
                Hybrid &amp;
                <br />
                Global First
              </h3>
              <p>
                Dedicated stipends, structured mentorship, and regular Hack Labs
                to prototype with bleeding-edge technologies.
              </p>
            </article>

            <article className="calpine-why-card calpine-why-cyan">
              <h3>
                Autonomy &amp;
                <br />
                Impact
              </h3>
              <p>
                Turn innovative ideas into working solutions. Every contributor
                has direct input and leadership visibility.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Current Openings */}
      <section className="current-openings-section" id="current-openings">
        <div className="openings-container">
          <div className="openings-header">
            <h2>
              Current <span>Openings</span>
            </h2>
            <p>
              Explore available roles across our international engineering hubs.
            </p>
          </div>

          <div className="openings-filters">
            <div className="opening-filter">
              <label htmlFor="professionFilter">Profession</label>
              <select
                id="professionFilter"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
              >
                <option value="all">All Professions</option>
                <option value="engineering">Engineering</option>
                <option value="research">Research</option>
                <option value="design">Design</option>
                <option value="consulting">Consulting</option>
              </select>
            </div>

            <div className="opening-filter">
              <label htmlFor="teamFilter">Team</label>
              <select
                id="teamFilter"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
              >
                <option value="all">All Teams</option>
                <option value="platform">Platform Architecture</option>
                <option value="ai-lab">Applied AI Lab</option>
                <option value="product">Product Design</option>
                <option value="advisory">Client Advisory</option>
              </select>
            </div>

            <div className="opening-filter">
              <label htmlFor="locationFilter">Location</label>
              <select
                id="locationFilter"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="all">All Locations</option>
                <option value="remote-us">Remote / US</option>
                <option value="kochi">Kochi &amp; Trivandrum</option>
                <option value="remote-global">Remote / Global</option>
                <option value="australia">Australia / VIC</option>
              </select>
            </div>
          </div>

          <div className="openings-list-header">
            <div className="openings-list-title">
              <h3>Open Positions</h3>
              <span className="opening-count" id="openingCount">
                {filtered.length}{" "}
                {filtered.length === 1 ? "Open Role" : "Open Roles"}
              </span>
            </div>

            <div className="opening-sort">
              <span>Sorted by:</span>
              <strong>Latest</strong>
            </div>
          </div>

          <div className="openings-list" id="openingsList">
            {filtered.map((job) => (
              <article
                key={job.id}
                className="opening-item"
                data-profession={job.profession}
                data-team={job.team}
                data-location={job.location}
              >
                <div className="opening-info">
                  <div className="opening-title-row">
                    <h4>{job.title}</h4>
                    <span
                      className={`opening-tag ${job.hot ? "hot-tag" : ""}`}
                    >
                      {job.tag}
                    </span>
                  </div>

                  <p className="opening-meta">
                    {job.teamLabel} <span>•</span> {job.experience}{" "}
                    <span>•</span> {job.salary}
                  </p>

                  <div className="opening-location">
                    <span className="location-dot" />
                    {job.locationLabel}
                    <span className="meta-dot">•</span>
                    <span className="posted-date">{job.posted}</span>
                  </div>
                </div>

                <Link href="/contact" className="opening-view-btn">
                  View Role <span>→</span>
                </Link>
              </article>
            ))}

            {filtered.length === 0 && (
              <div
                className="opening-empty"
                id="openingEmpty"
                style={{ display: "block" }}
              >
                <h4>No matching positions found</h4>
                <p>
                  Try changing your filters to explore other opportunities.
                </p>
              </div>
            )}
          </div>

          <div className="open-application">
            <div className="open-application-content">
              <h3>Don&apos;t see your specific role?</h3>
              <p>
                We are perpetually in search of extraordinary technologists and
                thinkers.
              </p>
            </div>

            <Link href="/contact" className="open-application-btn">
              Submit Open Application <span>⟶</span>
            </Link>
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
