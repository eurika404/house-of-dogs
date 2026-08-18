# House of Dogs — Multilingual Dog Shelter Directory (Germany)

A production-ready CMS for a directory of dog shelters (Tierheime) in Germany, built with Next.js 15 (App Router), Prisma + Supabase PostgreSQL, and Tailwind CSS v4. English is the default language; the admin enables additional languages and AI generates draft translations from the English content.

Implements the product defined in [PRD.md](./PRD.md), [Arsitektur.md](./Arsitektur.md), [design.md](./design.md), and [setup.md](./setup.md).

## Quick start

`.env` is preconfigured to use the project's Supabase PostgreSQL database (session pooler). For a fully local database instead, switch `prisma/schema.prisma` to `provider = "sqlite"` and set `DATABASE_URL="file:./dev.db"`.

```bash
npm install
npm run db:push     # create tables (Supabase, or local SQLite)
npm run db:seed     # locales, users, categories, 10 German shelters, articles, pages
npm run dev         # http://localhost:3000
```

**Admin panel:** http://localhost:3000/admin

| Login | Password | Role |
|---|---|---|
| `admin@houseofdogs.local` | `Admin123!` | owner (full access) |
| `editor@houseofdogs.local` | `Editor123!` | editor (write & submit) |

> Change these credentials before going live (Admin → Users).

## What's inside

### Public site (`/{locale}/…`)
- Homepage with hero + directory search, categories, featured shelters, latest articles, trust strip
- Directory index with keyword search and filters (category, city, state, verified) + sortable, paginated results
- Shelter detail pages: contact, opening hours, attributes, map link, related shelters, JSON-LD (`AnimalShelter`)
- Blog: article index with category filter, article pages with TOC, related articles, JSON-LD (`Article`)
- CMS pages: About, Contact, Privacy, Terms, Disclaimer
- Language switcher; missing translations fall back to English with a visible notice
- SEO: canonical + per-translation hreflang alternates, locale-slug redirects, OG/Twitter tags, `sitemap.xml` (per-locale, alternates aware), `robots.txt`

### Admin panel (`/admin`)
- Login (scrypt-hashed passwords, DB sessions, httpOnly cookies), RBAC with 5 roles, audit log
- Dashboard: counts, translation coverage, recent AI jobs & activity
- Articles & Pages editor: locale tabs, Markdown editor with preview, autoslug, revisions (last 20) with restore, submit → review → approve → publish/schedule workflow, SEO panel with character counters and search preview
- Listings: moderation queue by status, full editor (identity, localized copy, contact, location/coordinates, hours, attributes, media, SEO), publish blockers (city, category, English description)
- Categories per type and language
- Languages: enable/disable (default `en` locked), add locale, per-locale missing-translation counters, one-click "AI translate missing content"
- AI Studio: generate shelter listing from a brief, auto-translate all missing content, generate core pages, job history with per-locale outputs, status polling, retry for failed jobs
- Settings: site identity, per-language hero copy, AI provider selection, auto-translate/auto-publish toggles
- Users & roles management, audit log browser

### AI integration
Provider-agnostic `AiProvider` interface (`src/lib/ai/`):

| Provider | Config |
|---|---|
| **mock** (default) | No key needed — templated content for development/demos |
| gemini | `GEMINI_API_KEY` (model via `GEMINI_MODEL`, default `gemini-2.0-flash`) |
| openai | `OPENAI_API_KEY` (default `gpt-4o-mini`) |
| deepseek | `DEEPSEEK_API_KEY` (default `deepseek-chat`) |
| mimo | `MIMO_API_KEY` + `MIMO_BASE_URL` (OpenAI-compatible) |
| custom | `CUSTOM_API_KEY` + `CUSTOM_BASE_URL` + `CUSTOM_MODEL` (any OpenAI-compatible endpoint) |

Set the provider via `AI_PROVIDER` in `.env` or from Admin → Settings (API keys are env-only and never stored in the DB or sent to the browser).

**Safety rules (per PRD):** AI output is always saved as **draft** for human review, never overwrites published content, only uses facts provided in the brief (no invented statistics), and legal pages require explicit review. Publishing English content can auto-queue draft translations for other enabled languages (`auto_translate_on_publish`, on by default); auto-publishing translations is off by default (`auto_publish_translations`).

Jobs run in-process (fire-and-forget with DB-tracked status) — fine for `next start` and dev. For serverless hosting, move `processJob` into a worker/queue.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Prisma generate + production build |
| `npm start` | Production server |
| `npm run db:push` | Apply schema to the database |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Prisma Studio (browse data) |

## Project structure

```
src/
├── app/
│   ├── (site)/[locale]/        # public site (layout resolves locale, fallback, dir)
│   │   ├── page.tsx            # homepage
│   │   ├── directory/          # index + [slug] detail
│   │   ├── articles/           # index + [slug] detail
│   │   ├── categories/[slug]/
│   │   └── [slug]/page.tsx     # CMS pages (about, contact, privacy…)
│   ├── (admin)/admin/          # login + (dash)/ shell with all admin pages
│   ├── sitemap.ts / robots.ts
├── components/
│   ├── public/                 # header, footer, cards, pagination…
│   └── admin/                  # sidebar, editors (content/listing), AI studio…
├── lib/
│   ├── ai/                     # providers, prompts, job runner
│   ├── actions/                # server actions (auth, content, listings, ai…)
│   ├── auth/                   # sessions + RBAC
│   ├── content.ts / listings.ts# public read models with locale fallback
│   ├── seo.ts / jsonld.tsx / markdown.ts / settings.ts / audit.ts
└── middleware.ts               # locale prefixing (/ → /en)
prisma/
├── schema.prisma               # 20+ models mirroring setup.md
└── seed.ts
```

## Key decisions & migration path

- **Supabase PostgreSQL is the live database** (project `house-of-dogs`, region `eu-central-1`), connected through the **transaction pooler** (`aws-0-eu-central-1.pooler.supabase.com:6543` with `pgbouncer=true`) because the direct `db.*.supabase.co` host is IPv6-only on many networks and the session pooler can exhaust its 15-client cap under concurrent queries. Transaction mode releases connections immediately after each transaction and is the recommended configuration for Prisma. The connection string lives only in `.env` (git-ignored). For a zero-dependency local database, flip `prisma/schema.prisma` back to `provider = "sqlite"` + `DATABASE_URL="file:./dev.db"`. Status enums are stored as strings and validated with Zod at the application layer, so both databases work identically.
- **Auth is self-contained** (scrypt + DB sessions) so the app runs with zero external services; swap in Supabase Auth/Auth.js later without touching page code (`src/lib/auth/`).
- **Media** is referenced by URL in v1 (cover images, featured images). A full media library with uploads (FR-09) is the main missing "Should" feature.
- Slug rules: `unique(locale, slug)` across content, unique global slug per listing; German transliterations (ä→ae, ß→ss) handled in `slugify`.

## Verified end-to-end (production build)

- Public routes in `en` + `de`, filters, detail pages, 404s
- hreflang per published translation; EN-slug-on-DE-locale 307-redirects to the German slug
- Admin login → dashboard stats → AI Studio:
  - *Generate shelter listing* (mock provider) → job completed → draft listing with EN+DE translations
  - *Auto-translate missing content* → 7 German draft translations created (articles + pages)
  - Retry of a failed job (a real bug found & fixed during E2E)
- Sitemap (27 URLs at seed) and robots.txt

## Next steps (not yet implemented)

- Media library with upload flow (Epic G), redirect manager UI (FR-11), saved filters/column toggles in admin tables
- E2E test suite (Playwright) and CI (lint/typecheck/build)
- Real provider smoke tests (Gemini/OpenAI/DeepSeek) — only the mock provider was exercised in this environment
- Move AI job processing to a worker if deploying serverless
