import {
  getAllPageContents,
  getApprovedDocuments,
} from "@/lib/content-loader";
import type { KnowledgeChunk } from "@/types/rag";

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
            const text = `${item.label} (${item.title}): ${item.description}${
              techList ? ` Technologies: ${techList}.` : ""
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
  const docs = getApprovedDocuments();
  for (const doc of docs) {
    doc.sections.forEach((sec, idx) => {
      const docText = `${sec.heading}: ${sec.content}`;
      chunks.push({
        id: `doc-${doc.id}-${idx}`,
        title: sec.heading,
        sourceLabel: `${doc.title}`,
        sourceUrl: doc.sourcePath || "/about",
        category: doc.category,
        content: docText,
        keywords: extractKeywords(docText),
      });
    });
  }

  return chunks;
}
