import fs from "fs";
import path from "path";
import type { ApprovedDocument, NavigationConfig, PageContent } from "@/types/content";
import type { InsightsContent } from "@/types/insights";
import type { OurProcessContent } from "@/types/process";

const CONTENT_DIR = path.join(process.cwd(), "content");
const DOCUMENTS_DIR = path.join(CONTENT_DIR, "documents");

const FALLBACK_NAVIGATION: NavigationConfig = {
  brand: {
    name: "Calpine Tech",
    tagline: "Enterprise Digital Engineering",
    logoPath: "/images/calpine-logo.svg",
    logoAlt: "Calpine Tech Logo",
  },
  headerLinks: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
  headerCta: { label: "Contact Us", href: "/contact", variant: "primary" },
  footer: {
    description: "Enterprise software engineering and applied AI solutions.",
    columns: [],
    socials: [],
    copyright: "© 2026 Calpine Tech. All rights reserved.",
    legalLinks: [],
  },
  aiAssistant: {
    buttonLabel: "Ask AI",
    title: "Calpine Tech AI Assistant",
    subtitle: "Ask questions about our services and company.",
    placeholder: "Ask a question...",
    suggestedQuestions: [
      "What services does the company provide?",
      "How can I contact the company?",
    ],
    disclaimer: "Grounded in official website content.",
  },
};

function safeReadJson<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`[content-loader] Failed to read JSON at ${filePath}:`, error);
    return null;
  }
}

export function getNavigationContent(): NavigationConfig {
  const data = safeReadJson<Partial<NavigationConfig>>(
    path.join(CONTENT_DIR, "navigation.json")
  );
  if (!data) return FALLBACK_NAVIGATION;

  return {
    brand: { ...FALLBACK_NAVIGATION.brand, ...(data.brand ?? {}) },
    headerLinks: Array.isArray(data.headerLinks)
      ? data.headerLinks
      : FALLBACK_NAVIGATION.headerLinks,
    headerCta: data.headerCta ?? FALLBACK_NAVIGATION.headerCta,
    footer: { ...FALLBACK_NAVIGATION.footer, ...(data.footer ?? {}) },
    aiAssistant: {
      ...FALLBACK_NAVIGATION.aiAssistant,
      ...(data.aiAssistant ?? {}),
    },
  };
}

export function getPageContent(slug: string): PageContent {
  const safeSlug = slug.replace(/[^a-z0-9-_]/gi, "");
  const filePath = path.join(CONTENT_DIR, `${safeSlug}.json`);
  const data = safeReadJson<Partial<PageContent>>(filePath);

  if (!data) {
    return {
      slug: safeSlug,
      seo: {
        title: "Calpine Tech",
        description: "Enterprise digital engineering and AI solutions.",
      },
      sections: [],
    };
  }

  return {
    slug: data.slug ?? safeSlug,
    seo: {
      title: data.seo?.title ?? "Calpine Tech",
      description:
        data.seo?.description ?? "Enterprise digital engineering and AI solutions.",
      keywords: data.seo?.keywords ?? [],
    },
    sections: Array.isArray(data.sections) ? data.sections : [],
  };
}

export function getAllPageContents(): PageContent[] {
  try {
    if (fs.existsSync(CONTENT_DIR)) {
      const discovered = fs
        .readdirSync(CONTENT_DIR)
        .filter(
          (f) =>
            f.endsWith(".json") &&
            f !== "navigation.json" &&
            f !== "insights.json" &&
            f !== "our-process.json"
        )
        .sort()
        .map((f) => f.replace(/\.json$/i, ""));
      if (discovered.length > 0) {
        return discovered.map((slug) => getPageContent(slug));
      }
    }
  } catch (error) {
    console.error("[content-loader] Failed to scan content directory:", error);
  }

  const fallbackPages = [
    "home",
    "about",
    "services",
    "consulting",
    "products",
    "labs",
    "engineering",
    "contact",
    "faq",
  ];
  return fallbackPages.map((slug) => getPageContent(slug));
}

function parseMarkdownDocument(
  fileName: string,
  rawText: string
): ApprovedDocument {
  const id = fileName.replace(/\.(md|txt)$/i, "");
  const lines = rawText.split(/\r?\n/);

  let docTitle = id
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const sections: { heading: string; content: string }[] = [];
  let currentHeading = "Overview";
  let currentLines: string[] = [];

  const flush = () => {
    const content = currentLines.join(" ").replace(/\s+/g, " ").trim();
    if (content.length > 0) {
      sections.push({ heading: currentHeading, content });
    }
    currentLines = [];
  };

  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)/);
    const h2 = line.match(/^##+\s+(.+)/);
    if (h1) {
      flush();
      docTitle = h1[1].trim();
    } else if (h2) {
      flush();
      currentHeading = h2[1].trim();
    } else {
      currentLines.push(line.trim());
    }
  }
  flush();

  return {
    id,
    title: docTitle,
    category: "Knowledge Base",
    sourcePath: "/contact",
    sections,
  };
}

export function getApprovedDocuments(): ApprovedDocument[] {
  try {
    if (!fs.existsSync(DOCUMENTS_DIR)) return [];
    const files = fs
      .readdirSync(DOCUMENTS_DIR)
      .filter((f) => /\.(json|md|txt)$/i.test(f));
    const docs: ApprovedDocument[] = [];
    for (const file of files) {
      const fullPath = path.join(DOCUMENTS_DIR, file);
      if (file.endsWith(".json")) {
        const parsed = safeReadJson<ApprovedDocument>(fullPath);
        if (parsed && parsed.title && Array.isArray(parsed.sections)) {
          docs.push(parsed);
        }
      } else {
        const rawText = fs.readFileSync(fullPath, "utf-8");
        const parsed = parseMarkdownDocument(file, rawText);
        if (parsed.sections.length > 0) {
          docs.push(parsed);
        }
      }
    }
    return docs;
  } catch (error) {
    console.error("[content-loader] Failed to read approved documents:", error);
    return [];
  }
}

export function getInsightsContent(): InsightsContent | null {
  return safeReadJson<InsightsContent>(path.join(CONTENT_DIR, "insights.json"));
}

export function getOurProcessContent(): OurProcessContent | null {
  return safeReadJson<OurProcessContent>(path.join(CONTENT_DIR, "our-process.json"));
}
