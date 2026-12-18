"use client";

import React from "react";
import Link from "next/link";
import type { NavigationConfig } from "@/types/content";

function SocialIcon({ platform }: { platform: string }) {
  const key = platform.toLowerCase();
  if (key === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 3.5A1.75 1.75 0 1 1 5 7a1.75 1.75 0 0 1 0-3.5ZM3.5 9h3v11h-3zM9 9h2.9v1.5h.04A3.2 3.2 0 0 1 14.8 8.8c3.1 0 3.7 2 3.7 4.6V20h-3v-5.8c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3V20h-3z" />
      </svg>
    );
  }
  if (key === "youtube") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23 7.1a3 3 0 0 0-2.1-2.2C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.2c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.2 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.5 15.8V8.2l6.3 3.8z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.3-8.4L1.8 2h6.4l4.5 6.8zM17.8 20h1.7L7.3 3.9H5.5z" />
    </svg>
  );
}

export function Footer({ config }: { config: NavigationConfig }) {
  const servicesCol =
    config.footer.columns.find((c) => c.title.toUpperCase() === "SERVICES") ??
    config.footer.columns[0];
  const quickLinksCol =
    config.footer.columns.find((c) => c.title.toUpperCase() === "QUICK LINKS") ??
    config.footer.columns[1];
  const contactCol =
    config.footer.columns.find((c) => c.title.toUpperCase() === "CONTACT") ??
    config.footer.columns[2];

  const contactLinks = contactCol?.links ?? [];
  const addressLines = (
    contactLinks[0]?.label ??
    "Calpine I&T Solutions Pvt.Ltd\n1st floor, Thapasya Building\nInfopark Kochi, Kerala"
  ).split("\n");

  const badge = config.footer.badge ?? {
    number: "20+",
    title: "Years of excellence",
    subtitle: "Technology for a better tomorrow.",
    imagePath: "/assets/image/badge.png",
  };

  return (
    <footer className="site-footer">
      <div className="footer-main">
        {/* Brand */}
        <div className="footer-brand">
          <Link href="/" className="footer-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.brand.logoPath}
              alt={config.brand.logoAlt}
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = "1";
                  img.src = "/images/calpine-logo.png";
                }
              }}
            />
          </Link>

          <h3 className="footer-tagline">
            {config.footer.headlinePrefix ?? "Powering a"}
            <br />
            <span>
              {config.footer.headlineHighlight ?? "sustainable future."}
            </span>
          </h3>

          <p className="footer-description">{config.footer.description}</p>

          <div className="footer-brand-actions">
            {config.footer.primaryCta && (
              <Link href={config.footer.primaryCta.href} className="btn-primary">
                {config.footer.primaryCta.label} <span>↗</span>
              </Link>
            )}
            {config.footer.secondaryCta && (
              <Link
                href={config.footer.secondaryCta.href}
                className="footer-btn-outline"
              >
                {config.footer.secondaryCta.label} ↗
              </Link>
            )}
          </div>
        </div>

        {/* Services */}
        {servicesCol && (
          <div className="footer-services">
            <h3>{servicesCol.title}</h3>
            <div className="footer-link-column">
              {servicesCol.links.map((link) => (
                <Link key={link.label} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Quick Links */}
        {quickLinksCol && (
          <div className="footer-links">
            <h3>{quickLinksCol.title}</h3>
            <div className="footer-link-column">
              {quickLinksCol.links.map((link) => (
                <Link key={link.label} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Contact */}
        <div className="footer-contact">
          <h3>{contactCol?.title ?? "CONTACT"}</h3>

          <div className="contact-item">
            <span className="contact-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/location.png" alt="" />
            </span>
            <span>
              {addressLines.map((line, idx) => (
                <React.Fragment key={idx}>
                  {line}
                  {idx < addressLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </span>
          </div>

          <div className="contact-item contact-phone">
            <span className="contact-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/phone.png" alt="" />
            </span>
            <a href={contactLinks[1]?.href ?? "tel:04844060306"}>
              {contactLinks[1]?.label ?? "0484-406-0306"}
            </a>
          </div>

          <div className="contact-item">
            <span className="contact-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/mail.svg" alt="" />
            </span>
            <a href={contactLinks[2]?.href ?? "mailto:hello@calpinetech.com"}>
              {contactLinks[2]?.label ?? "hello@calpinetech.com"}
            </a>
          </div>
        </div>

        {/* Experience Badge */}
        <div className="footer-badge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={badge.imagePath ?? "/assets/image/badge.png"}
            alt={`${badge.number} ${badge.title}`}
          />
          <p>{badge.title}</p>
          <span>{badge.subtitle}</span>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="footer-copyright">{config.footer.copyright}</div>

        <div className="footer-bottom-right">
          <div className="footer-legal">
            {config.footer.legalLinks.map((link) =>
              link.href ? (
                <Link key={link.label} href={link.href}>
                  {link.label}
                </Link>
              ) : (
                <a key={link.label} style={{ cursor: "default" }}>
                  {link.label}
                </a>
              )
            )}
          </div>

          {config.footer.socials.length > 0 && (
            <div className="footer-social">
              {config.footer.socials.map((social) => (
                <a
                  key={social.platform}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                >
                  <SocialIcon platform={social.platform} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
