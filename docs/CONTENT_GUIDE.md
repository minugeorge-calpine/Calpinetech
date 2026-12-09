# Content Management Guide

All website copy, headings, navigation items, buttons, imagery, and FAQs are stored as JSON in the `content/` directory.

## Content Files

| File | Purpose |
| :--- | :--- |
| `content/navigation.json` | Brand identity, header links, header CTA, footer columns, social links, AI assistant labels |
| `content/home.json` | Home page SEO metadata and ordered sections |
| `content/about.json` | About page SEO metadata and ordered sections |
| `content/services.json` | Services catalog and engagement models |
| `content/contact.json` | Contact form labels, service dropdown options, direct contact, global offices |
| `content/faq.json` | Categorized FAQ items |
| `content/documents/*.json` | Additional approved corporate documents indexed by the AI RAG assistant |

## Supported Section Types

Any page JSON can compose sections in any order inside its `"sections": []` array:

- `hero` (`variant`: `"home"` or `"page"`)
- `statistics`
- `services` (`layout`: `"grid"` or `"detailed"`)
- `about`
- `features`
- `testimonials`
- `gallery`
- `faq`
- `contact`
- `cta`

## Adding or Updating Content

1. Open the target JSON file in `content/`.
2. Edit text, reorder `sections`, or add new items to `items`.
3. Place any new images in `public/images/` and reference them as `"/images/your-file.svg"` (or `.png` / `.webp`).
4. Missing or broken image paths automatically fall back to a clean placeholder via `SafeImage`.
5. Changes to `content/*.json` and `content/documents/*.json` are automatically picked up by the AI RAG indexer on the next server start/reload.
