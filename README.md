# Calpine Tech — Dynamic Corporate Website Platform

A modern, premium, JSON-driven, theme-configurable corporate website built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and a **grounded AI-powered RAG Search Assistant**.

Designed as a reusable corporate website platform—adding content, updating sections, or launching a new festival/event theme requires only JSON configuration and assets, never rewriting React components.

---

## Key Features

- **100% JSON-Driven Content**: All pages (`home`, `about`, `services`, `contact`, `faq`), navigation, footer links, and AI assistant prompts live in `content/*.json`.
- **Flexible Section Renderer**: `SectionRenderer` dynamically composes Hero, Statistics, Services, About, Features, Testimonials, Gallery (with lightbox), FAQ (with category filter), Contact Form & Offices, and CTA sections directly from JSON.
- **Dynamic Theme Engine**: Separate theme files in `themes/` (`default.json`, `christmas.json`, `diwali.json`, `onam.json`, `newyear.json`) control colors, typography, radii, shadows, background patterns, and festival effects.
- **One-File Theme Switching & Auto-Scheduling**: Controlled by `config/theme.config.json` (manual `activeTheme` + optional date-based `schedule` + live preview Theme Switcher widget).
- **Isolated, Lazy-Loaded Festival Decorations**: `FestivalDecorationLayer` dynamically loads only the active festival bundle (`ChristmasEffects`, `DiwaliEffects`, `OnamEffects`, `NewYearEffects`), respects `enableDecorations`, `enableAnimations`, and OS `prefers-reduced-motion`.
- **AI-Powered RAG Search Assistant**: Semantic vector search over all `content/*.json` and `content/documents/*.json` with replaceable `EmbeddingProvider` and `LLMProvider` (`local`, `openai`, `gemini`), clickable source citations, strict anti-hallucination refusal when information is unavailable, and server-side-only API key handling.

---

## Project Structure

```text
├── config/
│   └── theme.config.json          # Single control file for active theme & scheduling
├── content/
│   ├── navigation.json            # Brand, header, footer, AI assistant copy
│   ├── home.json                  # Home page SEO + ordered sections
│   ├── about.json                 # About page SEO + ordered sections
│   ├── services.json              # Services page SEO + ordered sections
│   ├── contact.json               # Contact form & global offices
│   ├── faq.json                   # Categorized FAQs
│   └── documents/
│       └── company-profile.json   # Approved corporate docs indexed by RAG
├── themes/
│   ├── default.json               # Calpine Tech corporate default
│   ├── christmas.json             # Snowflakes, stars, subtle lights
│   ├── diwali.json                # Glowing diyas, sparkles, amber/gold accents
│   ├── onam.json                  # Kasavu gold, pookalam motifs, floral petals
│   └── newyear.json               # Confetti, sparkles, configurable countdown
├── public/images/                 # Local SVG/image assets referenced by JSON
├── src/
│   ├── app/                       # Next.js App Router pages & /api/rag route
│   ├── components/
│   │   ├── ai/                    # Decoupled AI Search Assistant UI
│   │   ├── decorations/           # Isolated, lazy-loaded festival effect modules
│   │   ├── layout/                # Header, Navigation, Footer
│   │   ├── sections/              # Reusable sections + SectionRenderer
│   │   ├── theme/                 # ThemeProvider & live ThemeSwitcher
│   │   └── ui/                    # DynamicIcon & SafeImage (error fallback)
│   ├── lib/
│   │   ├── content-loader.ts      # Safe JSON content loader with fallbacks
│   │   ├── theme-engine.ts        # Theme resolution, scheduling & CSS variables
│   │   └── rag/                   # Indexer, Embeddings, LLM providers & Engine
│   └── types/                     # TypeScript interfaces for content, themes & RAG
└── docs/
    ├── CONTENT_GUIDE.md
    ├── THEME_GUIDE.md
    └── RAG_ARCHITECTURE.md
```

---

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment (Optional for External AI Providers)

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

By default, the RAG assistant runs with `RAG_LLM_PROVIDER=local` and `RAG_EMBEDDING_PROVIDER=local`—working immediately with zero API keys. To use OpenAI or Google Gemini, set the provider and API key in `.env.local` (server-side only; never prefixed with `NEXT_PUBLIC_`).

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm run start
```

---

## Switching Themes

Edit `config/theme.config.json`:

```json
{
  "activeTheme": "christmas",
  "enableAnimations": true,
  "enableDecorations": true,
  "autoScheduleEnabled": false
}
```

Set `"autoScheduleEnabled": true` to automatically activate festival themes based on the date ranges in `schedule`. You can also preview all themes live using the floating **Theme** control button in the bottom-left corner of the site.

---

## Deployment

### Vercel (Recommended)

1. Push the repository to GitHub / GitLab / Bitbucket.
2. Import the project in [Vercel](https://vercel.com).
3. Add optional server-side environment variables (`RAG_LLM_PROVIDER`, `RAG_EMBEDDING_PROVIDER`, `OPENAI_API_KEY` or `GEMINI_API_KEY`) in Project Settings → Environment Variables.
4. Deploy.

### Docker / Node.js Server

```bash
npm ci
npm run build
NODE_ENV=production npm run start
```

---

## Documentation

- [Full Setup & Requirements Guide (Node, Gemini, Qdrant, Redis)](SETUP.md)
- [Content Management Guide](docs/CONTENT_GUIDE.md)
- [Theme Engine & Festival Guide](docs/THEME_GUIDE.md)
- [AI RAG Search Architecture](docs/RAG_ARCHITECTURE.md)
