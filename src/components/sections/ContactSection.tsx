"use client";

import React, { useRef, useState } from "react";
import type { ContactSectionData } from "@/types/content";

type EnquiryTabKey = "quote" | "partnership" | "general";

const ENQUIRY_TABS: {
  key: EnquiryTabKey;
  id: string;
  label: string;
  fieldLabel: string;
  fieldName: string;
  fieldPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitText: string;
}[] = [
  {
    key: "quote",
    id: "tab-quote",
    label: "Get a Quote",
    fieldLabel: "Service Interested In",
    fieldName: "service_interested_in",
    fieldPlaceholder: "App development",
    messageLabel: "Project Details",
    messagePlaceholder:
      "Brief about your project, timeline, and strategic goals...",
    submitText: "Request a Quote",
  },
  {
    key: "partnership",
    id: "tab-partnership",
    label: "Partnership",
    fieldLabel: "Partnership Type",
    fieldName: "partnership_type",
    fieldPlaceholder: "App development",
    messageLabel: "Tell Us About Your Proposal",
    messagePlaceholder:
      "Brief about your project, timeline, and strategic goals...",
    submitText: "Explore Partnership",
  },
  {
    key: "general",
    id: "tab-general",
    label: "General Enquiry",
    fieldLabel: "Subject",
    fieldName: "subject",
    fieldPlaceholder: "App development",
    messageLabel: "Your Message",
    messagePlaceholder:
      "Brief about your project, timeline, and strategic goals...",
    submitText: "Send Enquiry",
  },
];

export function ContactSection({ data }: { data: ContactSectionData }) {
  const [activeTab, setActiveTab] = useState<EnquiryTabKey>("quote");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [dynamicField, setDynamicField] = useState("");
  const [message, setMessage] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const currentTab =
    ENQUIRY_TABS.find((t) => t.key === activeTab) ?? ENQUIRY_TABS[0];

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % ENQUIRY_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + ENQUIRY_TABS.length) % ENQUIRY_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = ENQUIRY_TABS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActiveTab(ENQUIRY_TABS[nextIndex].key);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !email.trim() || !phone.trim() || !privacyConsent) {
      return;
    }
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setFirstName("");
    setLastName("");
    setEmail("");
    setCountryCode("+91");
    setPhone("");
    setCompany("");
    setDynamicField("");
    setMessage("");
    setPrivacyConsent(false);
  };

  return (
    <>
      <section className="contact-section" id={data.id}>
        <div className="contact-container">
          {/* Left content */}
          <div className="contact-info">
            <span className="contact-eyebrow">
              <span className="contact-eyebrow-dot" />
              CONNECT WITH US
            </span>

            <h2>
              Discover Digital
              <br />
              Transformation
            </h2>

            <p className="contact-intro">
              Please feel free to share your thoughts and we can discuss it over
              a cup of tea.
            </p>

            <a
              href="/assets/files/calpine-brochure.pdf"
              className="brochure-card"
              download
            >
              <span className="brochure-icon">
                <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path
                    d="M9 3.5h10l7 7V28H9V3.5Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M19 4v7h7M13 17h9M13 21h9"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
                <small>PDF</small>
              </span>

              <span className="brochure-text">
                <strong>Download Our Brochure</strong>
                <small>PDF 2.0 MB</small>
              </span>

              <span className="brochure-download" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>

            <div className="contact-stats">
              <div className="contact-stat">
                <strong>24h</strong>
                <span>Turnaround time</span>
              </div>

              <span className="contact-stat-divider" />

              <div className="contact-stat">
                <strong>100%</strong>
                <span>Strict NDA backed</span>
              </div>
            </div>
          </div>

          {/* Right form */}
          <div className="contact-form-wrapper">
            {/* Tabs */}
            <div
              className="contact-tabs"
              role="tablist"
              aria-label="Enquiry type"
            >
              {ENQUIRY_TABS.map((tab, idx) => {
                const isActive = tab.key === activeTab;
                return (
                  <button
                    key={tab.key}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    className={`contact-tab ${isActive ? "active" : ""}`}
                    type="button"
                    role="tab"
                    id={tab.id}
                    aria-selected={isActive}
                    aria-controls="contact-tab-panel"
                    tabIndex={isActive ? 0 : -1}
                    data-tab={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    suppressHydrationWarning
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {submitted ? (
              <div
                id="contact-tab-panel"
                role="tabpanel"
                aria-labelledby={currentTab.id}
                style={{
                  marginTop: "28px",
                  padding: "24px",
                  borderRadius: "18px",
                  border: "1px solid #C8E6C9",
                  background: "#F1FAF0",
                }}
              >
                <h3
                  style={{
                    margin: "0 0 8px",
                    fontSize: "20px",
                    fontWeight: 600,
                    color: "#171b17",
                  }}
                >
                  {data.form.successTitle}
                </h3>
                <p style={{ margin: "0 0 16px", fontSize: "15px" }}>
                  {data.form.successMessage}
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="contact-submit"
                >
                  <span>Send another enquiry</span>
                </button>
              </div>
            ) : (
              <form
                className="contact-form"
                id="contactForm"
                onSubmit={handleSubmit}
              >
                <input
                  type="hidden"
                  name="enquiry_type"
                  id="enquiryType"
                  value={currentTab.label}
                />

                <div
                  id="contact-tab-panel"
                  role="tabpanel"
                  aria-labelledby={currentTab.id}
                >
                  <div className="contact-fields">
                    <div className="contact-field">
                      <label htmlFor="firstName">
                        First Name <span>*</span>
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        name="first_name"
                        placeholder="Enter first name"
                        autoComplete="given-name"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        suppressHydrationWarning
                      />
                    </div>

                    <div className="contact-field">
                      <label htmlFor="lastName">Last Name</label>
                      <input
                        type="text"
                        id="lastName"
                        name="last_name"
                        placeholder="Enter last name"
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        suppressHydrationWarning
                      />
                    </div>

                    <div className="contact-field">
                      <label htmlFor="email">
                        Email <span>*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Enter email address"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        suppressHydrationWarning
                      />
                    </div>

                    <div className="contact-field">
                      <label htmlFor="phone">
                        Phone Number <span>*</span>
                      </label>

                      <div className="phone-input">
                        <select
                          name="country_code"
                          aria-label="Country calling code"
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          suppressHydrationWarning
                        >
                          <option value="+91">🇮🇳 +91</option>
                          <option value="+1">🇺🇸 +1</option>
                          <option value="+44">🇬🇧 +44</option>
                          <option value="+61">🇦🇺 +61</option>
                          <option value="+65">🇸🇬 +65</option>
                          <option value="+971">🇦🇪 +971</option>
                        </select>

                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          placeholder="Mobile number"
                          autoComplete="tel-national"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          suppressHydrationWarning
                        />
                      </div>
                    </div>

                    <div className="contact-field">
                      <label htmlFor="company">Company / Organization</label>
                      <input
                        type="text"
                        id="company"
                        name="company"
                        placeholder="Enter organization or enterprise name"
                        autoComplete="organization"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        suppressHydrationWarning
                      />
                    </div>

                    <div className="contact-field" id="dynamicFieldWrapper">
                      <label htmlFor="dynamicField" id="dynamicFieldLabel">
                        {currentTab.fieldLabel}
                      </label>
                      <input
                        type="text"
                        id="dynamicField"
                        name={currentTab.fieldName}
                        placeholder={currentTab.fieldPlaceholder}
                        value={dynamicField}
                        onChange={(e) => setDynamicField(e.target.value)}
                        suppressHydrationWarning
                      />
                    </div>

                    <div className="contact-field contact-field-full">
                      <label htmlFor="message" id="messageLabel">
                        {currentTab.messageLabel}
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={2}
                        maxLength={1000}
                        placeholder={currentTab.messagePlaceholder}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                      />

                      <div className="message-counter">
                        <span id="messageCount">{message.length}</span> / 1000
                      </div>
                    </div>
                  </div>

                  <div className="contact-form-bottom">
                    <label
                      className="privacy-consent"
                      htmlFor="privacyConsent"
                    >
                      <input
                        type="checkbox"
                        id="privacyConsent"
                        name="privacy_consent"
                        required
                        checked={privacyConsent}
                        onChange={(e) => setPrivacyConsent(e.target.checked)}
                      />

                      <span>
                        I have read the{" "}
                        <a href="#contact" rel="noopener noreferrer">
                          privacy policy
                        </a>{" "}
                        and consent to the processing of my personal data for
                        the purpose of handling my enquiry.
                      </span>
                    </label>

                    <button
                      type="submit"
                      className="contact-submit"
                      suppressHydrationWarning
                    >
                      <span id="contactSubmitText">
                        {currentTab.submitText}
                      </span>
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M5 12h14m-6-6 6 6-6 6"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Our Locations Section */}
      <section className="locations-section" id="locations">
        <div className="locations-container">
          {/* Section Heading */}
          <div className="locations-header">
            <h2>Our Locations</h2>
            <p>
              We work in all corners of the world. Find a WAC location near you.
            </p>
          </div>

          {/* Location Cards */}
          <div className="locations-grid">
            {/* USA */}
            <article className="location-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/location-usa.png"
                alt="United States office location"
                className="location-image"
                loading="lazy"
              />

              <div className="location-content">
                <h3>
                  <span className="country-flag">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/image/icon-usa.png" alt="USA" />
                  </span>
                  USA
                </h3>

                <address>
                  UVJ Technologies LLC, 3200 College Park Drive,
                  <br />
                  Unit 117, Round Rock, Texas 78665
                  <br />
                  Email:{" "}
                  <a href="mailto:info@calpinetech.com">info@calpinetech.com</a>
                  <br />
                  Phone: <a href="tel:+16505232925">+1-650-523-2925</a>
                </address>
              </div>
            </article>

            {/* Kochi */}
            <article className="location-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/location-india.png"
                alt="Kochi office location"
                className="location-image"
                loading="lazy"
              />

              <div className="location-content">
                <h3>
                  <span className="country-flag">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/image/icon-india.png" alt="" />
                  </span>
                  INDIA, <span className="location-city">Kochi</span>
                </h3>

                <address>
                  UVJ Technologies Pvt. Ltd (A Calpine Group Company) 1st Floor,
                  Thapasya Building InfoPark, Kochi, India-682042
                  <br />
                  Email:{" "}
                  <a href="mailto:info@calpinetech.com">info@calpinetech.com</a>
                  <br />
                  Phone: <a href="tel:+914844060306">+91-484-406-0306</a>
                  <br />
                  Fax: +91-484-241-5030
                </address>
              </div>
            </article>

            {/* Trivandrum */}
            <article className="location-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/location-tvm.png"
                alt="Trivandrum office location"
                className="location-image"
                loading="lazy"
              />

              <div className="location-content">
                <h3>
                  <span className="country-flag">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/image/icon-india.png" alt="" />
                  </span>
                  INDIA, <span className="location-city">Trivandrum</span>
                </h3>

                <address>
                  UVJ Technologies Pvt Ltd, Ground Floor, Carnival Technopark,
                  Technopark Phase-1, Kazhakkootam, Trivandrum - 695 581
                </address>
              </div>
            </article>

            {/* Australia */}
            <article className="location-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/image/location-australia.png"
                alt="Australia office location"
                className="location-image"
                loading="lazy"
              />

              <div className="location-content">
                <h3>
                  <span className="country-flag">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/image/icon-australia.png" alt="" />
                  </span>
                  Australia
                </h3>

                <address>
                  Calpine Technologies Australia Pvt Ltd: 35, Herriotts Blvd,
                  Glen Waverley, VIC 3150, Australia
                  <br />
                  Email:{" "}
                  <a href="mailto:info@calpinetech.com">info@calpinetech.com</a>
                </address>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
