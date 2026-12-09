import React from "react";
import type { SectionConfig } from "@/types/content";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { ServicesSection } from "./ServicesSection";
import { FeaturesSection } from "./FeaturesSection";
import { StatisticsSection } from "./StatisticsSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { GallerySection } from "./GallerySection";
import { FaqSection } from "./FaqSection";
import { ContactSection } from "./ContactSection";
import { CtaBannerSection } from "./CtaBannerSection";
import { CoreOfferingsSection } from "./CoreOfferingsSection";
import { ProductShowcaseSection } from "./ProductShowcaseSection";
import { TechExpertiseSection } from "./TechExpertiseSection";
import { SecurityComplianceSection } from "./SecurityComplianceSection";
import { CultureBentoSection } from "./CultureBentoSection";
import { SplitCtaSection } from "./SplitCtaSection";
import { LightHeroSection } from "./LightHeroSection";
import { CapabilityOverviewSection } from "./CapabilityOverviewSection";
import { FeatureCarouselSection } from "./FeatureCarouselSection";
import { SplitFaqSection } from "./SplitFaqSection";
import { ValuePillarsSection } from "./ValuePillarsSection";
import { DarkCardsSection } from "./DarkCardsSection";
import { ClearWayForwardSection } from "./ClearWayForwardSection";
import { RelatedConsultingSection } from "./RelatedConsultingSection";
import { LabsBannerSection } from "./LabsBannerSection";
import { PastelPillarsSection } from "./PastelPillarsSection";
import { ProductDeepDiveSection } from "./ProductDeepDiveSection";
import { ConsultingHubSection } from "./ConsultingHubSection";

export function SectionRenderer({ sections }: { sections: SectionConfig[] }) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return null;
  }

  return (
    <>
      {sections.map((section) => {
        if (!section || !section.type) return null;

        switch (section.type) {
          case "hero":
            return <HeroSection key={section.id} data={section} />;
          case "about":
            return <AboutSection key={section.id} data={section} />;
          case "services":
            return <ServicesSection key={section.id} data={section} />;
          case "features":
            return <FeaturesSection key={section.id} data={section} />;
          case "statistics":
            return <StatisticsSection key={section.id} data={section} />;
          case "testimonials":
            return <TestimonialsSection key={section.id} data={section} />;
          case "gallery":
            return <GallerySection key={section.id} data={section} />;
          case "faq":
            return <FaqSection key={section.id} data={section} />;
          case "contact":
            return <ContactSection key={section.id} data={section} />;
          case "cta":
            return <CtaBannerSection key={section.id} data={section} />;
          case "core-offerings":
            return <CoreOfferingsSection key={section.id} data={section} />;
          case "product-showcase":
            return <ProductShowcaseSection key={section.id} data={section} />;
          case "tech-expertise":
            return <TechExpertiseSection key={section.id} data={section} />;
          case "security-compliance":
            return <SecurityComplianceSection key={section.id} data={section} />;
          case "culture-bento":
            return <CultureBentoSection key={section.id} data={section} />;
          case "split-cta":
            return <SplitCtaSection key={section.id} data={section} />;
          case "light-hero":
            return <LightHeroSection key={section.id} data={section} />;
          case "capability-overview":
            return <CapabilityOverviewSection key={section.id} data={section} />;
          case "feature-carousel":
            return <FeatureCarouselSection key={section.id} data={section} />;
          case "split-faq":
            return <SplitFaqSection key={section.id} data={section} />;
          case "value-pillars":
            return <ValuePillarsSection key={section.id} data={section} />;
          case "dark-cards":
            return <DarkCardsSection key={section.id} data={section} />;
          case "clear-way-forward":
            return <ClearWayForwardSection key={section.id} data={section} />;
          case "related-consulting":
            return <RelatedConsultingSection key={section.id} data={section} />;
          case "labs-banner":
            return <LabsBannerSection key={section.id} data={section} />;
          case "pastel-pillars":
            return <PastelPillarsSection key={section.id} data={section} />;
          case "product-deep-dive":
            return <ProductDeepDiveSection key={section.id} data={section} />;
          case "consulting-hub":
            return <ConsultingHubSection key={section.id} data={section} />;
          default:
            return null;
        }
      })}
    </>
  );
}
