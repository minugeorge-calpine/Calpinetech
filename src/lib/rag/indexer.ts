import {
  getAllPageContents,
  getApprovedDocuments,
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
    if (para.length <= maxChars) {
      const sentences = para
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      units.push(...(sentences.length > 0 ? sentences : [para]));
    } else {
      const sentences = para
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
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

      // Build sentence/word-aware overlap from the tail of the previous chunk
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
            .map((i) => `${i.title} (${i.description})`)
            .join("; ")}.`;
          chunks.push({
            id: `${page.slug}-${section.id}`,
            title: "Calpine Tech Core Offerings",
            sourceLabel: `${pageLabel} · Core Offerings`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Services",
            content: summary,
            keywords: extractKeywords(summary),
          });
          for (const item of section.items) {
            const itemText = `${item.title}: ${item.description}`;
            chunks.push({
              id: `${page.slug}-${section.id}-${item.id}`,
              title: item.title,
              sourceLabel: `${pageLabel} · ${item.title}`,
              sourceUrl: item.href ?? `${pageUrl}#${section.id}`,
              category: "Services",
              content: itemText,
              keywords: extractKeywords(itemText),
            });
          }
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
            title: "Calpine Tech Technology Expertise",
            sourceLabel: `${pageLabel} · Technology Expertise`,
            sourceUrl: `${pageUrl}#${section.id}`,
            category: "Capabilities",
            content: `${section.titlePrefix} ${section.titleHighlight}. ${techText}`,
            keywords: extractKeywords(techText),
          });
          for (const cat of section.categories) {
            const catText = `${cat.label} expertise at Calpine Tech includes: ${cat.technologies
              .map((t) => t.name)
              .join(", ")}.`;
            chunks.push({
              id: `${page.slug}-${section.id}-${cat.id}`,
              title: `${cat.label} — Technology Expertise`,
              sourceLabel: `Tech Stack · ${cat.label}`,
              sourceUrl: `${pageUrl}#${section.id}`,
              category: "Capabilities",
              content: catText,
              keywords: extractKeywords(catText),
            });
          }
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
          for (const item of section.items) {
            const techList = (item.technologies ?? []).map((t) => t.label).join(", ");
            const text = `${item.label} (${item.title}): ${item.description}${techList ? ` Technologies: ${techList}.` : ""
              }`;
            chunks.push({
              id: `${page.slug}-${section.id}-${item.id}`,
              title: `${item.label} — ${pageLabel}`,
              sourceLabel: `${pageLabel} · ${item.label}`,
              sourceUrl: `${pageUrl}#${section.id}`,
              category: page.slug === "labs" ? "Company" : "Services",
              content: text,
              keywords: extractKeywords(text),
            });
          }
          break;
        }
        case "product-deep-dive": {
          for (const prod of section.items) {
            const metricsText = prod.metrics
              .map((m) => `${m.value} ${m.label}`)
              .join(", ");
            const overviewTab = prod.tabs[0]?.body ?? "";
            const text = `${prod.name} (${prod.eyebrow}): ${prod.summary} ${overviewTab} Impact metrics: ${metricsText}. Tags: ${prod.tags.join(", ")}.`;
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
            const overviewText = `${tab.tabLabel} Consulting: ${tab.hero.description} Services include: ${serviceList}.`;
            chunks.push({
              id: `${page.slug}-${section.id}-${tab.id}-overview`,
              title: `${tab.tabLabel} Consulting`,
              sourceLabel: `Consulting · ${tab.tabLabel}`,
              sourceUrl: `/consulting?tab=${tab.id}`,
              category: "Services",
              content: overviewText,
              keywords: extractKeywords(overviewText),
            });
            for (const svc of tab.services) {
              const stepsText = svc.steps
                .map((st) => `${st.heading}: ${st.description}`)
                .join(" ");
              const svcText = `${tab.tabLabel} — ${svc.title}. ${stepsText} Takeaway: ${svc.takeaway}`;
              chunks.push({
                id: `${page.slug}-${section.id}-${tab.id}-${svc.id}`,
                title: `${svc.title} (${tab.tabLabel})`,
                sourceLabel: `${tab.tabLabel} · ${svc.title}`,
                sourceUrl: `/consulting?tab=${tab.id}`,
                category: "Services",
                content: svcText,
                keywords: extractKeywords(svcText),
              });
            }
          }
          break;
        }
        default:
          break;
      }
    }
  }

  // Index approved corporate documents from content/documents/*.json
  // Automatically splits oversized section content into overlapping chunks
  // while preserving the section heading on every sub-chunk.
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
