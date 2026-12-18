export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
}

export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface CTAButton {
  label: string;
  href: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  icon?: string;
}

export interface NavigationConfig {
  brand: {
    name: string;
    tagline: string;
    logoPath: string;
    logoAlt: string;
  };
  headerLinks: LinkItem[];
  headerCta: CTAButton;
  footer: {
    headlinePrefix?: string;
    headlineHighlight?: string;
    description: string;
    primaryCta?: CTAButton;
    secondaryCta?: CTAButton;
    badge?: {
      number: string;
      title: string;
      subtitle: string;
      imagePath?: string;
    };
    columns: {
      title: string;
      links: LinkItem[];
    }[];
    socials: {
      platform: string;
      href: string;
      label: string;
    }[];
    copyright: string;
    legalLinks: LinkItem[];
  };
  aiAssistant: {
    buttonLabel: string;
    title: string;
    subtitle: string;
    placeholder: string;
    suggestedQuestions: string[];
    disclaimer: string;
  };
}

export interface HeroQuickAction {
  label: string;
  query?: string;
  href?: string;
}

export interface HeroSectionData {
  id: string;
  type: "hero";
  variant?: "home" | "page";
  badge?: string;
  title: string;
  highlightedText?: string;
  titleLine2?: string;
  subtitle: string;
  aiSearch?: {
    enabled: boolean;
    placeholder: string;
    exploreLabel: string;
    exploreIcon?: string;
    exploreOptions?: { label: string; query: string }[];
    quickPromptLabel?: string;
    quickActions?: HeroQuickAction[];
  };
  primaryCta?: CTAButton;
  secondaryCta?: CTAButton;
  image?: {
    src: string;
    alt: string;
  };
  highlights?: {
    label: string;
    value: string;
  }[];
}

export interface AboutSectionData {
  id: string;
  type: "about";
  eyebrow?: string;
  title: string;
  description: string;
  paragraphs?: string[];
  image?: {
    src: string;
    alt: string;
  };
  pillars?: {
    title: string;
    description: string;
    icon: string;
  }[];
  cta?: CTAButton;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  image?: string;
  capabilities: string[];
  href?: string;
}

export interface ServicesSectionData {
  id: string;
  type: "services";
  eyebrow?: string;
  title: string;
  subtitle: string;
  layout?: "grid" | "detailed";
  items: ServiceItem[];
  cta?: CTAButton;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  metric?: string;
}

export interface FeaturesSectionData {
  id: string;
  type: "features";
  eyebrow?: string;
  title: string;
  subtitle: string;
  items: FeatureItem[];
}

export interface StatisticItem {
  id: string;
  value: string;
  label: string;
  detail?: string;
}

export interface StatisticsSectionData {
  id: string;
  type: "statistics";
  eyebrow?: string;
  title?: string;
  items: StatisticItem[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar?: string;
}

export interface TestimonialsSectionData {
  id: string;
  type: "testimonials";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: TestimonialItem[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  alt: string;
}

export interface GallerySectionData {
  id: string;
  type: "gallery";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: GalleryItem[];
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface FaqSectionData {
  id: string;
  type: "faq";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  showCategoryFilter?: boolean;
  items: FaqItem[];
  cta?: CTAButton;
}

export interface OfficeLocation {
  city: string;
  country: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
}

export interface ContactSectionData {
  id: string;
  type: "contact";
  eyebrow?: string;
  title: string;
  subtitle: string;
  form: {
    nameLabel: string;
    emailLabel: string;
    companyLabel: string;
    serviceLabel: string;
    serviceOptions: string[];
    messageLabel: string;
    submitLabel: string;
    successTitle: string;
    successMessage: string;
  };
  offices: OfficeLocation[];
  directContact: {
    email: string;
    phone: string;
    responseTime: string;
  };
}

export interface CtaBannerSectionData {
  id: string;
  type: "cta";
  eyebrow?: string;
  title: string;
  subtitle: string;
  primaryCta: CTAButton;
  secondaryCta?: CTAButton;
}

export interface CoreOfferingItem {
  id: string;
  title: string;
  titleLine2?: string;
  description: string;
  icon: string;
  iconImage?: string;
  decorationImage?: string;
  decorationClass?: string;
  cardClass?: string;
  tint: "blue" | "peach" | "lavender" | "pink" | "apricot" | "sky";
  href?: string;
}

export interface CoreOfferingsSectionData {
  id: string;
  type: "core-offerings";
  introLine1: string;
  introLine2: string;
  introHighlight: string;
  introSubtitle: string;
  headingLine1: string;
  headingHighlight: string;
  headingSubtitle: string;
  introArtImage?: string;
  items: CoreOfferingItem[];
}

export interface ProductShowcaseItem {
  id: string;
  name: string;
  eyebrow: string;
  subtitle: string;
  description: string;
  tags: string[];
  ctaLabel: string;
  ctaHref: string;
  image: string;
  alt: string;
}

export interface ProductShowcaseSectionData {
  id: string;
  type: "product-showcase";
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  items: ProductShowcaseItem[];
}

export interface TechCategory {
  id: string;
  label: string;
  panelTitle?: string;
  technologies: {
    name: string;
    shortCode?: string;
    accentColor: string;
    iconImage?: string;
    logoSlug?: string;
  }[];
}

export interface TechExpertiseSectionData {
  id: string;
  type: "tech-expertise";
  variant?: "default" | "intelligence";
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix?: string;
  subtitle: string;
  categories: TechCategory[];
}

export interface SecurityPillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  iconImage?: string;
}

export interface SecurityDetailItem {
  number: string;
  title: string;
  description: string;
}

export interface SecurityComplianceSectionData {
  id: string;
  type: "security-compliance";
  eyebrow: string;
  title: string;
  subtitle: string;
  dropIcon?: string;
  pillars: SecurityPillar[];
  details?: SecurityDetailItem[];
  cta?: CTAButton;
}

export interface CultureBentoSectionData {
  id: string;
  type: "culture-bento";
  workCulture: {
    title: string;
    description: string;
    image: string;
    alt: string;
    href: string;
  };
  csr: {
    title: string;
    description: string;
    image: string;
    alt: string;
    href: string;
  };
  rooted: {
    title: string;
    titleLine2?: string;
    description: string;
    linkLabel: string;
    linkHref: string;
    mapImage?: string;
  };
}

export interface SplitCtaSectionData {
  id: string;
  type: "split-cta";
  titleLine1: string;
  titleLine2: string;
  titleHighlight: string;
  cardEyebrow: string;
  cardTitle: string;
  cta: CTAButton;
}

export interface LightHeroSectionData {
  id: string;
  type: "light-hero";
  variant?: "default" | "products" | "labs" | "engineering";
  eyebrow?: string;
  subTabs?: {
    id: string;
    label: string;
    active?: boolean;
    title?: string;
    description?: string;
  }[];
  titleLine1: string;
  titleHighlight?: string;
  titleSuffix?: string;
  titleLine2?: string;
  titleLine2Highlight?: string;
  subtitle: string;
  primaryCta?: CTAButton;
  secondaryCta?: CTAButton;
}

export interface CapabilityOverviewItem {
  id: string;
  label: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  steps?: { label: string; title: string; description: string; tags?: string[] }[];
  calloutTitle?: string;
  calloutText?: string;
  caseStudyLabel?: string;
  caseStudyHref?: string;
  technologies?: { label: string; tint: "blue" | "peach" | "lavender" | "pink" | "apricot" | "sky" | "green" }[];
}

export interface CapabilityOverviewSectionData {
  id: string;
  type: "capability-overview";
  variant?: "default" | "labs" | "engineering";
  headingLine1: string;
  headingHighlight: string;
  subtitle?: string;
  items: CapabilityOverviewItem[];
  tabItems?: Record<string, CapabilityOverviewItem[]>;
}

export interface FeatureCarouselSectionData {
  id: string;
  type: "feature-carousel";
  slides: {
    id: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    ctaLabel?: string;
    ctaHref?: string;
    image: string;
    alt: string;
  }[];
}

export interface SplitFaqSectionData {
  id: string;
  type: "split-faq";
  variant?: "default" | "labs" | "engineering";
  titleLine1: string;
  titleHighlight: string;
  subtitle: string;
  items: { id: string; question: string; answer: string }[];
}

export interface ValuePillarsSectionData {
  id: string;
  type: "value-pillars";
  items: {
    id: string;
    title: string;
    description: string;
    icon: string;
    iconColor: string;
  }[];
}

export interface DarkCardsSectionData {
  id: string;
  type: "dark-cards";
  eyebrow?: string;
  titlePrefix: string;
  titleHighlight?: string;
  titleSuffix?: string;
  titleLine2?: string;
  subtitle?: string;
  align?: "center" | "left";
  cards: {
    id: string;
    number?: string;
    icon?: string;
    title: string;
    description: string;
    linkLabel?: string;
    linkHref?: string;
  }[];
}

export interface ClearWayForwardSectionData {
  id: string;
  type: "clear-way-forward";
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix?: string;
  steps: {
    id: string;
    title: string;
    description: string;
    icon: string;
    tint: "peach" | "blue" | "sky" | "green";
  }[];
  takeawaysTitle: string;
  takeaways: string[];
}

export interface RelatedConsultingSectionData {
  id: string;
  type: "related-consulting";
  banner?: {
    title: string;
    subtitle: string;
    href: string;
    tags: string[];
  };
  heading: string;
  cards: {
    id: string;
    title: string;
    description: string;
    linkLabel: string;
    linkHref: string;
  }[];
}

export interface LabsBannerSectionData {
  id: string;
  type: "labs-banner";
  title: string;
  description: string;
  brandPrefix: string;
  logoImage?: string;
  tileLetters: { letter: string; bg: string }[];
}

export interface PastelPillarsSectionData {
  id: string;
  type: "pastel-pillars";
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  items: {
    id: string;
    title: string;
    description: string;
    icon: string;
    iconImage?: string;
    cardClass?: string;
    decorationImage?: string;
    tint: "peach" | "blue" | "green" | "yellow";
  }[];
}

export interface ProductDeepDiveItem {
  id: string;
  number: string;
  name: string;
  eyebrow: string;
  summary: string;
  tags: string[];
  ctaLabel?: string;
  ctaHref?: string;
  image: string;
  alt: string;
  tabs: {
    id: string;
    label: string;
    heading: string;
    body: string;
    highlights?: string[];
    metrics?: { value: string; label: string }[];
    features?: { title: string; description: string }[];
    steps?: { number: string; title: string; description: string }[];
  }[];
  metrics: {
    value: string;
    label: string;
  }[];
}

export interface ProductDeepDiveSectionData {
  id: string;
  type: "product-deep-dive";
  titleHighlight: string;
  titleRest: string;
  subtitle: string;
  items: ProductDeepDiveItem[];
}

export interface ConsultingServiceItem {
  id: string;
  number: string;
  title: string;
  image: string;
  imageAlt: string;
  steps: {
    heading: string;
    description: string;
  }[];
  takeaway: string;
}

export interface ConsultingPracticeTab {
  id: string;
  tabLabel: string;
  hero: {
    titlePrefix: string;
    titleHighlight: string;
    titleSuffix?: string;
    titleLine2?: string;
    description: string;
  };
  benefits: {
    id: string;
    title: string;
    description: string;
    icon: string;
    iconColor: string;
  }[];
  servicesHeadingLine1: string;
  servicesHeadingHighlight: string;
  servicesSubtitle: string;
  services: ConsultingServiceItem[];
  industries: {
    titlePrefix: string;
    titleHighlight: string;
    titleSuffix: string;
    cards: {
      id: string;
      icon: string;
      title: string;
      description: string;
    }[];
  };
  process: {
    titlePrefix: string;
    titleHighlight: string;
    titleSuffix?: string;
    steps: {
      id: string;
      title: string;
      description: string;
      icon: string;
      tint: "peach" | "blue" | "sky" | "green";
    }[];
    takeawaysTitle: string;
    takeaways: string[];
  };
  relatedTabs: {
    tabId: string;
    title: string;
    description: string;
    linkLabel: string;
  }[];
}

export interface ConsultingHubSectionData {
  id: string;
  type: "consulting-hub";
  hardwareBanner?: {
    title: string;
    subtitle: string;
    href: string;
    tags: string[];
  };
  tabs: ConsultingPracticeTab[];
}

export type SectionConfig =
  | HeroSectionData
  | AboutSectionData
  | ServicesSectionData
  | FeaturesSectionData
  | StatisticsSectionData
  | TestimonialsSectionData
  | GallerySectionData
  | FaqSectionData
  | ContactSectionData
  | CtaBannerSectionData
  | CoreOfferingsSectionData
  | ProductShowcaseSectionData
  | TechExpertiseSectionData
  | SecurityComplianceSectionData
  | CultureBentoSectionData
  | SplitCtaSectionData
  | LightHeroSectionData
  | CapabilityOverviewSectionData
  | FeatureCarouselSectionData
  | SplitFaqSectionData
  | ValuePillarsSectionData
  | DarkCardsSectionData
  | ClearWayForwardSectionData
  | RelatedConsultingSectionData
  | LabsBannerSectionData
  | PastelPillarsSectionData
  | ProductDeepDiveSectionData
  | ConsultingHubSectionData;

export interface PageContent {
  slug: string;
  seo: SEOConfig;
  sections: SectionConfig[];
}

export interface ApprovedDocument {
  id: string;
  title: string;
  category: string;
  sourcePath: string;
  sections: {
    heading: string;
    content: string;
  }[];
}
