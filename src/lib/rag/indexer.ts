import {
  getAllPageContents,
  getApprovedDocuments,
  getInsightsContent,
  getOurProcessContent,
} from "@/lib/content-loader";
import type { KnowledgeChunk } from "@/types/rag";

export const MAX_CHUNK_CHARS = 900;
export const CHUNK_OVERLAP_CHARS = 150;

function extractKeywords(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2)
    )
  );
}

function splitLongSegmentByWords(segment: string, maxChars: number): string[] {
  const words = segment.split(/\s+/).filter(Boolean);
  const pieces: string[] = [];
  let current = "";

  for (const word of words) {
    if (word.length > maxChars) {
      if (current) {
        pieces.push(current);
        current = "";
      }
      for (let i = 0; i < word.length; i += maxChars) {
        pieces.push(word.slice(i, i + maxChars));
      }
      continue;
    }

    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      pieces.push(current);
      current = word;
    }
  }

  if (current) {
    pieces.push(current);
  }
  return pieces;
}

function takeWordSuffix(text: string, maxChars: number): string {
  if (maxChars <= 0 || text.length <= maxChars) return maxChars <= 0 ? "" : text;
  const slice = text.slice(text.length - maxChars);
  const firstSpace = slice.indexOf(" ");
  if (firstSpace > 0 && firstSpace < slice.length - 1) {
    return slice.slice(firstSpace + 1).trim();
  }
  return slice.trim();
}

/**
 * Automatically splits long text into overlapping, boundary-aware chunks
 * (paragraphs -> sentences -> words -> hard slice) so large content fields
 * stay accurate for vector retrieval and LLM context windows.
 * Text within `maxChars` is returned unchanged as a single chunk.
 */
export function splitTextIntoChunks(
  text: string,
  maxChars = MAX_CHUNK_CHARS,
  overlapChars = CHUNK_OVERLAP_CHARS
): string[] {
  const normalized = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!normalized) return [];
  if (normalized.length <= maxChars) return [normalized];

  const effectiveOverlap = Math.max(
    0,
    Math.min(overlapChars, Math.floor(maxChars * 0.4))
  );

  // Break into paragraph -> sentence -> word-bounded units, each <= maxChars
  const units: string[] = [];
  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, " ").trim())
    .filter(Boolean);

  for (const para of paragraphs) {
    const sentences = para
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (para.length <= maxChars) {
      units.push(...(sentences.length > 0 ? sentences : [para]));
    } else {
      for (const sentence of sentences) {
        if (sentence.length <= maxChars) {
          units.push(sentence);
        } else {
          units.push(...splitLongSegmentByWords(sentence, maxChars));
        }
      }
    }
  }

  const result: string[] = [];
  let currentUnits: string[] = [];
  let currentLen = 0;

  for (const unit of units) {
    const sep = currentUnits.length > 0 ? 1 : 0;
    if (currentUnits.length > 0 && currentLen + sep + unit.length > maxChars) {
      result.push(currentUnits.join(" ").trim());

      const maxAllowedOverlap = Math.min(
        effectiveOverlap,
        Math.max(0, maxChars - unit.length - 1)
      );
      const overlapUnits: string[] = [];
      let overlapLen = 0;

      if (maxAllowedOverlap > 0) {
        for (let i = currentUnits.length - 1; i >= 0; i--) {
          const candidate = currentUnits[i];
          const extra = overlapUnits.length > 0 ? 1 : 0;
          if (overlapLen + extra + candidate.length <= maxAllowedOverlap) {
            overlapUnits.unshift(candidate);
            overlapLen += extra + candidate.length;
          } else {
            break;
          }
        }

        if (overlapUnits.length === 0) {
          const tail = takeWordSuffix(
            currentUnits[currentUnits.length - 1],
            maxAllowedOverlap
          );
          if (tail) {
            overlapUnits.push(tail);
            overlapLen = tail.length;
          }
        }
      }

      currentUnits = overlapUnits;
      currentLen = overlapLen;
    }

    currentLen += (currentUnits.length > 0 ? 1 : 0) + unit.length;
    currentUnits.push(unit);
  }

  if (currentUnits.length > 0) {
    result.push(currentUnits.join(" ").trim());
  }

  return result;
}

function expandOversizedChunks(chunks: KnowledgeChunk[]): KnowledgeChunk[] {
  const expanded: KnowledgeChunk[] = [];

  for (const chunk of chunks) {
    if (chunk.content.length <= MAX_CHUNK_CHARS) {
      expanded.push(chunk);
      continue;
    }

    const parts = splitTextIntoChunks(
      chunk.content,
      MAX_CHUNK_CHARS,
      CHUNK_OVERLAP_CHARS
    );

    if (parts.length <= 1) {
      expanded.push(chunk);
      continue;
    }

    parts.forEach((part, partIdx) => {
      expanded.push({
        ...chunk,
        id: `${chunk.id}-part-${partIdx + 1}`,
        title: `${chunk.title} (Part ${partIdx + 1}/${parts.length})`,
        content: part,
        keywords: extractKeywords(`${chunk.title} ${part}`),
      });
    });
  }

  return expanded;
}

export function buildKnowledgeChunks(): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [];
  const pages = getAllPageContents();

  for (const page of pages) {
    const pageUrl = page.slug === "home" ? "/" : `/${page.slug}`;
    const pageLabel =
      page.slug.charAt(0).toUpperCase() + page.slug.slice(1) + " Page";

    for (const section of page.sections) {
      switch (section.type) {
        case "hero": {
          const text = `${section.title} ${section.highlightedText ?? ""} ${section.titleLine2 ?? ""}. ${section.subtitle}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: `${pageLabel}: Overview`,
            sourceLabel: `${pageLabel} · Hero`,
            sourceUrl: pageUrl,
            category: "Overview",
            content: text.trim(),
            keywords: extractKeywords(text),
          });
          break;
        }
        case "about": {
          const pillars = (section.pillars ?? [])
            .map((p) => `${p.title}: ${p.description}`)
            .join(" ");
          const text = `${section.title}. ${section.description} ${(
            section.paragraphs ?? []
          ).join(" ")} ${pillars}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: section.title,
            sourceLabel: `${pageLabel} · About`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Company",
            content: text.trim(),
            keywords: extractKeywords(text),
          });
          break;
        }
        case "services": {
          // Summary chunk of all services on this page
          const allNames = section.items.map((s) => s.title).join(", ");
          const summaryText = `${section.title}. ${section.subtitle} Services provided: ${allNames}.`;
          chunks.push({
            id: `${page.slug}-${section.id}-summary`,
            title: `${section.title} (Overview)`,
            sourceLabel: `${pageLabel} · Services`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Services",
            content: summaryText,
            keywords: extractKeywords(summaryText),
          });

          // Individual service chunks for high-precision retrieval
          for (const svc of section.items) {
            const svcText = `${svc.title}: ${svc.description} Key capabilities: ${svc.capabilities.join(
              ", "
            )}.`;
            chunks.push({
              id: `${page.slug}-${section.id}-${svc.id}`,
              title: svc.title,
              sourceLabel: `${pageLabel} · ${svc.title}`,
              sourceUrl: svc.href ?? `${pageUrl}#${svc.id}`,
              category: "Services",
              content: svcText,
              keywords: extractKeywords(svcText),
            });
          }
          break;
        }
        case "features": {
          const featText = `${section.title}. ${section.subtitle} ${section.items
            .map(
              (f) =>
                `${f.title}${f.metric ? ` (${f.metric})` : ""}: ${f.description}`
            )
            .join(" ")}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: section.title,
            sourceLabel: `${pageLabel} · Capabilities`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Capabilities",
            content: featText,
            keywords: extractKeywords(featText),
          });
          break;
        }
        case "statistics": {
          const statText = `Calpine Tech key metrics: ${section.items
            .map((s) => `${s.value} ${s.label} (${s.detail ?? ""})`)
            .join("; ")}.`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: `${pageLabel}: Company Metrics`,
            sourceLabel: `${pageLabel} · Statistics`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Company",
            content: statText,
            keywords: extractKeywords(statText),
          });
          break;
        }
        case "faq": {
          for (const item of section.items) {
            const faqText = `Question: ${item.question} Answer: ${item.answer}`;
            chunks.push({
              id: `${page.slug}-${item.id}`,
              title: item.question,
              sourceLabel: `FAQ · ${item.category}`,
              sourceUrl: `/faq#${item.id.replace("faq-", "")}`,
              category: item.category,
              content: faqText,
              keywords: extractKeywords(faqText),
            });
          }
          break;
        }
        case "contact": {
          const officesText = section.offices
            .map(
              (o) =>
                `${o.city}, ${o.country}: ${o.address} (Phone: ${o.phone}, Email: ${o.email}, Hours: ${o.hours})`
            )
            .join(" | ");
          const contactText = `How to contact Calpine Tech: Email ${section.directContact.email}, Phone ${section.directContact.phone}. Response time: ${section.directContact.responseTime}. Global offices: ${officesText}.`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: "Contact Information & Global Offices",
            sourceLabel: "Contact Page · Direct & Offices",
            sourceUrl: "/contact#offices",
            category: "Contact",
            content: contactText,
            keywords: extractKeywords(contactText),
          });
          break;
        }
        case "core-offerings": {
          const summary = `${section.headingLine1} ${section.headingHighlight}: ${section.headingSubtitle} Offerings: ${section.items
            .map((i) => `${i.title}: ${i.description}`)
            .join(" | ")}.`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: "Calpine Tech Core Offerings",
            sourceLabel: `${pageLabel} · Core Offerings`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Services",
            content: summary,
            keywords: extractKeywords(summary),
          });
          break;
        }
        case "product-showcase": {
          const allProducts = section.items
            .map((p) => `${p.name} (${p.subtitle})`)
            .join(", ");
          chunks.push({
            id: `${page.slug}-${section.id}-overview`,
            title: "Products Built by Calpine Tech",
            sourceLabel: `${pageLabel} · What We Have Built`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Products",
            content: `${section.titlePrefix} ${section.titleHighlight}: ${section.subtitle} Featured products: ${allProducts}.`,
            keywords: extractKeywords(`${section.subtitle} ${allProducts}`),
          });
          for (const product of section.items) {
            const prodText = `${product.name} — ${product.subtitle} (${product.eyebrow}). ${product.description} Capabilities & Tags: ${product.tags.join(", ")}.`;
            chunks.push({
              id: `${page.slug}-${section.id}-${product.id}`,
              title: `${product.name} — ${product.subtitle}`,
              sourceLabel: `Product · ${product.name}`,
              sourceUrl: product.ctaHref || `${pageUrl}#${section.id}`,
              category: "Products",
              content: prodText,
              keywords: extractKeywords(prodText),
            });
          }
          break;
        }
        case "tech-expertise": {
          const techText = section.categories
            .map(
              (c) =>
                `${c.label}: ${c.technologies.map((t) => t.name).join(", ")}`
            )
            .join(" | ");
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: `${pageLabel}: ${section.titlePrefix} ${section.titleHighlight}`.trim(),
            sourceLabel: `${pageLabel} · Technology Expertise`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Capabilities",
            content: `${section.titlePrefix} ${section.titleHighlight}. ${techText}`.trim(),
            keywords: extractKeywords(techText),
          });
          break;
        }
        case "security-compliance": {
          const secText = `${section.eyebrow} — ${section.title}. ${section.subtitle} ${section.pillars
            .map((p) => `${p.title} (${p.subtitle}): ${p.description}`)
            .join(" ")}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: "Security, Governance & Compliance",
            sourceLabel: `${pageLabel} · Security & Compliance`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Security",
            content: secText,
            keywords: extractKeywords(secText),
          });
          break;
        }
        case "culture-bento": {
          const cultureText = `Work Culture: ${section.workCulture.description} CSR Activities: ${section.csr.description} ${section.rooted.title} ${section.rooted.description}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: "Work Culture, CSR & Kerala Heritage",
            sourceLabel: `${pageLabel} · Culture & CSR`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Company",
            content: cultureText,
            keywords: extractKeywords(cultureText),
          });
          break;
        }
        case "capability-overview": {
          const indexCapabilityItem = (
            item: (typeof section.items)[number],
            tabId?: string
          ) => {
            const stepsText = (item.steps ?? [])
              .map((s) => `${s.title}: ${s.description}`)
              .join(" ");
            const allTags = Array.from(
              new Set([
                ...(item.technologies ?? []).map((t) => t.label),
                ...(item.steps ?? []).flatMap((s) => s.tags ?? []),
              ])
            );
            const techList = allTags.join(", ");
            const body = stepsText || item.description;
            const tabLabel = tabId
              ? tabId
                  .split("-")
                  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                  .join(" ")
              : "";
            const text = `${tabLabel ? `${tabLabel} — ` : ""}${item.label}: ${body}${
              techList ? ` Technologies: ${techList}.` : ""
            }`;
            chunks.push({
              id: `${page.slug}-${section.id}-${tabId ? `${tabId}-` : ""}${item.id}`,
              title: `${item.label} — ${tabLabel || pageLabel}`,
              sourceLabel: tabLabel
                ? `${pageLabel} · ${tabLabel} · ${item.label}`
                : `${pageLabel} · ${item.label}`,
              sourceUrl: tabId
                ? `${pageUrl}?tab=${tabId}#${section.id}`
                : `${pageUrl}#${section.id}`,
              category: page.slug === "labs" ? "Company" : "Services",
              content: text,
              keywords: extractKeywords(text),
            });
          };

          if (section.tabItems && Object.keys(section.tabItems).length > 0) {
            for (const [tabId, items] of Object.entries(section.tabItems)) {
              for (const item of items) {
                indexCapabilityItem(item, tabId);
              }
            }
          } else {
            for (const item of section.items) {
              indexCapabilityItem(item);
            }
          }
          break;
        }
        case "product-deep-dive": {
          for (const prod of section.items) {
            const metricsText = (prod.metrics ?? [])
              .map((m) => `${m.value} ${m.label}`)
              .join(", ");
            const tabsText = prod.tabs
              .map((t) => {
                const extra = [
                  ...(t.highlights ?? []),
                  ...(t.features ?? []).map(
                    (f) => `${f.title}: ${f.description}`
                  ),
                  ...(t.steps ?? []).map(
                    (s) => `${s.title}: ${s.description}`
                  ),
                ].join(" ");
                return `${t.label} — ${t.heading}: ${t.body} ${extra}`.trim();
              })
              .join(" ");
            const text = `${prod.name} (${prod.eyebrow}): ${prod.summary} ${tabsText}${
              metricsText ? ` Impact metrics: ${metricsText}.` : ""
            } Tags: ${prod.tags.join(", ")}.`;
            chunks.push({
              id: `${page.slug}-${section.id}-${prod.id}`,
              title: `${prod.name} — ${prod.eyebrow}`,
              sourceLabel: `Products · ${prod.name}`,
              sourceUrl: `${pageUrl}#${section.id}`,
              category: "Products",
              content: text,
              keywords: extractKeywords(text),
            });
          }
          break;
        }
        case "split-faq": {
          for (const item of section.items) {
            const text = `Question: ${item.question} Answer: ${item.answer}`;
            chunks.push({
              id: `${page.slug}-${section.id}-${item.id}`,
              title: item.question,
              sourceLabel: `${pageLabel} · FAQ`,
              sourceUrl: `${pageUrl}#${section.id}`,
              category: "Services",
              content: text,
              keywords: extractKeywords(text),
            });
          }
          break;
        }
        case "consulting-hub": {
          for (const tab of section.tabs) {
            const serviceList = tab.services.map((s) => s.title).join(", ");
            const benefitsText = tab.benefits
              .map((b) => `${b.title}: ${b.description}`)
              .join(" ");
            const industriesText = tab.industries.cards
              .map((c) => `${c.title}: ${c.description}`)
              .join(" ");
            const processText = `${tab.process.steps
              .map((st) => `${st.title}: ${st.description}`)
              .join(" ")} Takeaways: ${tab.process.takeaways.join("; ")}.`;
            const overviewText = `${tab.tabLabel} Consulting: ${tab.hero.description} Services include: ${serviceList}. Key benefits: ${benefitsText}`;
            chunks.push({
              id: `${page.slug}-${section.id}-${tab.id}-overview`,
              title: `${tab.tabLabel} Consulting`,
              sourceLabel: `Consulting · ${tab.tabLabel}`,
              sourceUrl: `/consulting?tab=${tab.id}`,
              category: "Services",
              content: overviewText,
              keywords: extractKeywords(overviewText),
            });
            chunks.push({
              id: `${page.slug}-${section.id}-${tab.id}-process`,
              title: `${tab.tabLabel} Industries & Delivery Process`,
              sourceLabel: `Consulting · ${tab.tabLabel} Process`,
              sourceUrl: `/consulting?tab=${tab.id}`,
              category: "Services",
              content: `${tab.tabLabel} Industries served: ${industriesText} Delivery Process: ${processText}`,
              keywords: extractKeywords(`${industriesText} ${processText}`),
            });
            // Group services in chunks of 3 to stay compact for fast single-batch indexing
            const GROUP_SIZE = 3;
            for (let g = 0; g < tab.services.length; g += GROUP_SIZE) {
              const group = tab.services.slice(g, g + GROUP_SIZE);
              const groupTitles = group.map((s) => s.title).join(", ");
              const groupBody = group
                .map((svc) => {
                  const stepsText = svc.steps
                    .map((st) => `${st.heading}: ${st.description}`)
                    .join(" ");
                  return `${svc.title} — ${stepsText} Takeaway: ${svc.takeaway}`;
                })
                .join(" | ");
              chunks.push({
                id: `${page.slug}-${section.id}-${tab.id}-grp-${g}`,
                title: `${tab.tabLabel}: ${groupTitles}`,
                sourceLabel: `${tab.tabLabel} · ${group[0].title}`,
                sourceUrl: `/consulting?tab=${tab.id}`,
                category: "Services",
                content: groupBody,
                keywords: extractKeywords(`${groupTitles} ${groupBody}`),
              });
            }
          }
          break;
        }
        case "light-hero": {
          const title = [
            section.titleLine1,
            section.titleHighlight,
            section.titleSuffix,
            section.titleLine2,
            section.titleLine2Highlight,
          ]
            .filter(Boolean)
            .join(" ");
          const text = `${title}. ${section.subtitle}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: `${pageLabel}: ${title}`,
            sourceLabel: `${pageLabel} · Overview`,
            sourceUrl: pageUrl,
            category: page.slug === "products" ? "Products" : "Capabilities",
            content: text.trim(),
            keywords: extractKeywords(text),
          });
          break;
        }
        case "labs-banner": {
          const text = `${section.title} ${section.description}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: `Calpine Labs: ${section.title}`,
            sourceLabel: `${pageLabel} · Mission`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Company",
            content: text.trim(),
            keywords: extractKeywords(text),
          });
          break;
        }
        case "pastel-pillars": {
          const text = `${section.titlePrefix} ${section.titleHighlight}. ${section.subtitle} ${section.items
            .map((i) => `${i.title}: ${i.description}`)
            .join(" ")}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: `${section.titlePrefix} ${section.titleHighlight}`,
            sourceLabel: `${pageLabel} · Pillars`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Company",
            content: text.trim(),
            keywords: extractKeywords(text),
          });
          break;
        }
        case "dark-cards": {
          const heading = `${section.titlePrefix} ${section.titleHighlight ?? ""} ${section.titleLine2 ?? ""}`.trim();
          const text = `${heading}. ${section.subtitle ?? ""} ${section.cards
            .map((c) => `${c.title}: ${c.description}`)
            .join(" ")}`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: heading,
            sourceLabel: `${pageLabel} · Approach`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: page.slug === "products" ? "Products" : "Capabilities",
            content: text.trim(),
            keywords: extractKeywords(text),
          });
          break;
        }
        case "feature-carousel": {
          const text = section.slides
            .map((s) => `${s.titleLine1} ${s.titleLine2}: ${s.description}`)
            .join(" ");
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: `${pageLabel} Engineering Highlights`,
            sourceLabel: `${pageLabel} · Highlights`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Capabilities",
            content: text.trim(),
            keywords: extractKeywords(text),
          });
          break;
        }
        default:
          break;
      }
    }
  }

  // Index Insights hub & topic pages from content/insights.json
  const insights = getInsightsContent();
  if (insights) {
    const { hub, topics } = insights;

    const hubOverviewText = [
      `${hub.hero.eyebrow}: ${hub.hero.heading.before}${hub.hero.heading.highlight}`,
      hub.hero.description,
      `${hub.featured.titleLine1} ${hub.featured.titleHighlight}${hub.featured.titleSuffix}: ${hub.featured.description}`,
    ]
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    chunks.push({
      id: "insights-hub-overview",
      title: "Calpine Insights & Perspectives Overview",
      sourceLabel: "Insights · Overview",
      sourceUrl: "/insights",
      category: "Insights",
      content: hubOverviewText,
      keywords: extractKeywords(hubOverviewText),
    });

    const hubPerspectivesText = `${hub.perspectives.heading.before}${hub.perspectives.heading.highlight} ${hub.perspectives.subtitle} ${hub.perspectives.cards
      .map((c) => `${c.title}: ${c.description}`)
      .join(" ")}`.trim();

    chunks.push({
      id: "insights-hub-perspectives",
      title: "Insights: Perspectives For A Changing World",
      sourceLabel: "Insights · Perspectives",
      sourceUrl: "/insights",
      category: "Insights",
      content: hubPerspectivesText,
      keywords: extractKeywords(hubPerspectivesText),
    });

    for (const article of hub.ideas.articles) {
      const articleText = `${article.title} (${article.badge} · ${article.category}): ${article.description}`;
      chunks.push({
        id: `insights-hub-article-${article.id || extractKeywords(article.title).slice(0, 3).join("-")}`,
        title: `Insight: ${article.title}`,
        sourceLabel: `Insights · ${article.badge}`,
        sourceUrl: "/insights#ideas-exploring",
        category: "Insights",
        content: articleText,
        keywords: extractKeywords(articleText),
      });
    }

    for (const topic of Object.values(topics)) {
      const topicUrl = `/insights/${topic.slug}`;
      const topicTitle = topic.hero.eyebrow;

      const heroText = [
        `${topicTitle} — ${topic.hero.heading.before}${topic.hero.heading.highlight}`,
        topic.hero.description,
        `${topic.perspectives.heading.before}${topic.perspectives.heading.highlight} ${topic.perspectives.subtitle}`,
        ...topic.perspectives.cards.map((c) => `${c.title}: ${c.description}`),
      ]
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      chunks.push({
        id: `insights-${topic.slug}-overview`,
        title: `Insights · ${topicTitle}`,
        sourceLabel: `Insights · ${topicTitle}`,
        sourceUrl: topicUrl,
        category: "Insights",
        content: heroText,
        keywords: extractKeywords(heroText),
      });

      const businessText = [
        `${topic.business.heading.before} ${topic.business.heading.highlight}`,
        topic.business.subtitle,
        ...topic.business.items.map((item) => `${item.title}: ${item.description}`),
      ]
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      chunks.push({
        id: `insights-${topic.slug}-outcomes`,
        title: `${topicTitle}: ${topic.business.heading.before.trim()} ${topic.business.heading.highlight}`.trim(),
        sourceLabel: `Insights · ${topicTitle}`,
        sourceUrl: topicUrl,
        category: "Insights",
        content: businessText,
        keywords: extractKeywords(businessText),
      });

      topic.ideas.cards.forEach((card, idx) => {
        const cardText = `${card.title} (${card.badge} · ${card.category}): ${card.description}`;
        chunks.push({
          id: `insights-${topic.slug}-article-${idx + 1}`,
          title: `${topicTitle}: ${card.title}`,
          sourceLabel: `Insights · ${topicTitle}`,
          sourceUrl: `${topicUrl}#ideas`,
          category: "Insights",
          content: cardText,
          keywords: extractKeywords(cardText),
        });
      });
    }
  }

  // Index Our Process 5-phase methodology from content/our-process.json
  const processData = getOurProcessContent();
  if (processData) {
    const heroText = `${processData.hero.eyebrow}: ${processData.hero.heading.before} ${processData.hero.heading.highlight}. ${processData.hero.description}`.replace(/\s+/g, " ").trim();
    chunks.push({
      id: "our-process-overview",
      title: "Calpine Our Process Overview",
      sourceLabel: "Our Process · Overview",
      sourceUrl: "/our-process",
      category: "Capabilities",
      content: heroText,
      keywords: extractKeywords(heroText),
    });

    for (const tab of processData.tabs) {
      const tabUrl = `/our-process?tab=${tab.id}`;
      const discoveryText = [
        `Our Process — ${tab.label}: ${tab.discovery.heading.before} ${tab.discovery.heading.highlight}`,
        tab.discovery.intro,
        `${tab.discovery.subheading} ${tab.discovery.subdescription}`,
        ...tab.discovery.checks.map((c) => `${c.title}: ${c.items.join(", ")}`),
      ]
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      chunks.push({
        id: `our-process-${tab.id}-discovery`,
        title: `Our Process · ${tab.label}`,
        sourceLabel: `Our Process · ${tab.label}`,
        sourceUrl: tabUrl,
        category: "Capabilities",
        content: discoveryText,
        keywords: extractKeywords(discoveryText),
      });

      const auditText = [
        `${tab.label} — ${tab.audit.heading.before} ${tab.audit.heading.highlight}`,
        tab.audit.subtitle,
        ...tab.audit.cards.map((c) => `${c.title}: ${c.description}`),
        `${tab.audit.deliverablesTitle}: ${tab.audit.deliverables.join(", ")}`,
        `${tab.strategy.heading.before} ${tab.strategy.heading.highlight} ${tab.strategy.subtitle}`,
        ...tab.strategy.cards.map((c) => `${c.title}: ${c.description}`),
      ]
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      chunks.push({
        id: `our-process-${tab.id}-deliverables`,
        title: `Our Process · ${tab.label} Deliverables & Strategy`,
        sourceLabel: `Our Process · ${tab.label}`,
        sourceUrl: tabUrl,
        category: "Capabilities",
        content: auditText,
        keywords: extractKeywords(auditText),
      });
    }
  }

  // Index approved corporate documents from content/documents/*.{json,md,txt}
  const docs = getApprovedDocuments();
  for (const doc of docs) {
    doc.sections.forEach((sec, idx) => {
      const prefix = sec.heading ? `${sec.heading}: ` : "";
      const maxBodyChars = Math.max(200, MAX_CHUNK_CHARS - prefix.length);
      const parts = splitTextIntoChunks(
        sec.content,
        maxBodyChars,
        CHUNK_OVERLAP_CHARS
      );

      parts.forEach((part, partIdx) => {
        const isMulti = parts.length > 1;
        const docText = `${prefix}${part}`;
        chunks.push({
          id: isMulti
            ? `doc-${doc.id}-${idx}-part-${partIdx + 1}`
            : `doc-${doc.id}-${idx}`,
          title: isMulti
            ? `${sec.heading} (Part ${partIdx + 1}/${parts.length})`
            : sec.heading,
          sourceLabel: `${doc.title}`,
          sourceUrl: doc.sourcePath || "/about",
          category: doc.category,
          content: docText,
          keywords: extractKeywords(docText),
        });
      });
    });
  }

  return expandOversizedChunks(chunks);
}
