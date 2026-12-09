"use client";

import React, { useState } from "react";
import { Mail, Phone, Clock, MapPin, CheckCircle2, Send } from "lucide-react";
import type { ContactSectionData } from "@/types/content";

export function ContactSection({ data }: { data: ContactSectionData }) {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    company: "",
    service: data.form.serviceOptions[0] ?? "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      return;
    }
    setSubmitted(true);
  };

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Contact Form */}
          <div
            className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-8 lg:col-span-7"
            style={{
              borderRadius: "var(--theme-card-radius)",
              boxShadow: "var(--theme-shadow)",
            }}
          >
            {data.eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--theme-primary)]">
                {data.eyebrow}
              </p>
            )}
            <h2
              className="mt-2 text-2xl font-bold text-[var(--theme-text)] sm:text-3xl"
              style={{ fontFamily: "var(--theme-heading-font)" }}
            >
              {data.title}
            </h2>
            <p className="mt-2 text-sm text-[var(--theme-text-muted)]">
              {data.subtitle}
            </p>

            {submitted ? (
              <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                  <div>
                    <h3 className="text-base font-bold text-[var(--theme-text)]">
                      {data.form.successTitle}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
                      {data.form.successMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormState({
                          name: "",
                          email: "",
                          company: "",
                          service: data.form.serviceOptions[0] ?? "",
                          message: "",
                        });
                      }}
                      className="mt-4 text-xs font-semibold text-[var(--theme-primary)] underline"
                    >
                      Send another inquiry
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[var(--theme-text)]"
                    >
                      {data.form.nameLabel} *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:border-[var(--theme-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[var(--theme-text)]"
                    >
                      {data.form.emailLabel} *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:border-[var(--theme-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-semibold text-[var(--theme-text)]"
                    >
                      {data.form.companyLabel}
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={formState.company}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, company: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:border-[var(--theme-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-xs font-semibold text-[var(--theme-text)]"
                    >
                      {data.form.serviceLabel}
                    </label>
                    <select
                      id="contact-service"
                      value={formState.service}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, service: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:border-[var(--theme-primary)] focus:outline-none"
                    >
                      {data.form.serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[var(--theme-text)]"
                  >
                    {data.form.messageLabel} *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, message: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:border-[var(--theme-primary)] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--theme-primary)",
                    color: "var(--theme-primary-fg)",
                    borderRadius: "var(--theme-btn-radius)",
                  }}
                >
                  <span>{data.form.submitLabel}</span>
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          {/* Direct Contact + Offices */}
          <div id="offices" className="space-y-6 lg:col-span-5">
            <div
              className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-6"
              style={{ borderRadius: "var(--theme-card-radius)" }}
            >
              <h3 className="text-base font-bold text-[var(--theme-text)]">
                Direct Inquiries
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[var(--theme-text-muted)]">
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[var(--theme-primary)]" />
                  <a
                    href={`mailto:${data.directContact.email}`}
                    className="font-medium text-[var(--theme-text)] hover:underline"
                  >
                    {data.directContact.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[var(--theme-primary)]" />
                  <span>{data.directContact.phone}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-primary)]" />
                  <span>{data.directContact.responseTime}</span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {data.offices.map((office) => (
                <div
                  key={office.city}
                  className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5"
                  style={{ borderRadius: "var(--theme-card-radius)" }}
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[var(--theme-primary)]" />
                    <h4 className="text-sm font-bold text-[var(--theme-text)]">
                      {office.city} · {office.country}
                    </h4>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                    {office.address}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--theme-text-muted)]">
                    <span>{office.phone}</span>
                    <span>{office.email}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
