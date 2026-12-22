export interface SplitHeading {
  before: string;
  highlight: string;
  after?: string;
}

export interface PerspectiveCard {
  cardClass: string;
  icon: string;
  title: string;
  description: string;
}

export interface BusinessOutcomeItem {
  number: string;
  title: string;
  description: string;
}

export interface IdeaArticleCard {
  id?: string;
  filterCategory?: string;
  image: string;
  imageAlt: string;
  badge: string;
  category: string;
  readTime: string;
  title: string;
  description: string;
}

export interface InsightTopicPage {
  slug: string;
  metaTitle: string;
  hero: {
    eyebrow: string;
    heading: SplitHeading;
    description: string;
  };
  perspectives: {
    heading: SplitHeading;
    subtitle: string;
    cards: PerspectiveCard[];
  };
  business: {
    heading: SplitHeading;
    subtitle: string;
    image: string;
    imageAlt: string;
    items: BusinessOutcomeItem[];
  };
  ideas: {
    heading: SplitHeading;
    subtitle: string;
    cards: IdeaArticleCard[];
  };
  cta: {
    heading: SplitHeading;
    eyebrow: string;
    headline: string;
    buttonLabel: string;
    buttonHref?: string;
  };
}

export interface InsightsHubData {
  metaTitle: string;
  metaDescription: string;
  hero: {
    eyebrow: string;
    heading: SplitHeading;
    description: string;
  };
  featured: {
    titleLine1: string;
    titleHighlight: string;
    titleSuffix: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
    image: string;
    imageAlt: string;
    imageLabel: string;
  };
  perspectives: {
    heading: SplitHeading;
    subtitle: string;
    cards: PerspectiveCard[];
  };
  ideas: {
    heading: SplitHeading;
    subtitle: string;
    filters: { id: string; label: string }[];
    articles: IdeaArticleCard[];
  };
  cta: {
    headingLine1: string;
    headingHighlight: string;
    eyebrow: string;
    headline: string;
    buttonLabel: string;
    buttonHref: string;
  };
}

export interface InsightsContent {
  hub: InsightsHubData;
  topics: Record<string, InsightTopicPage>;
}
