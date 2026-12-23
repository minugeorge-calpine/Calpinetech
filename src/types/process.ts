export interface ProcessSplitHeading {
  before: string;
  highlight: string;
  after?: string;
  breakBeforeHighlight?: boolean;
}

export interface ProcessDiscoveryCheck {
  title: string;
  items: string[];
}

export interface ProcessAuditCard {
  title: string;
  description: string;
}

export interface ProcessStrategyCard {
  iconVariant: string;
  svgInner: string;
  title: string;
  description: string;
}

export interface ProcessTabData {
  id: string;
  label: string;
  discovery: {
    heading: ProcessSplitHeading;
    intro: string;
    subheading: string;
    subdescription: string;
    checks: ProcessDiscoveryCheck[];
    image: string;
    imageAlt: string;
  };
  audit: {
    heading: ProcessSplitHeading;
    subtitle: string;
    cards: ProcessAuditCard[];
    deliverablesTitle: string;
    deliverables: string[];
  };
  strategy: {
    sectionId: string;
    heading: ProcessSplitHeading;
    subtitle: string;
    cards: ProcessStrategyCard[];
  };
  cta: {
    heading: ProcessSplitHeading;
    eyebrow: string;
    headline: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
  };
}

export interface OurProcessContent {
  metaTitle: string;
  metaDescription: string;
  hero: {
    eyebrow: string;
    heading: ProcessSplitHeading;
    description: string;
  };
  tabs: ProcessTabData[];
}
