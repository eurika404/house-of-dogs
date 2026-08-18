# COLDSTART.md — House of Dogs Project Handoff

> Dokumen ini memberikan konteks lengkap untuk AI agent yang melanjutkan pengembangan proyek ini. Baca seluruh dokumen sebelum menulis kode.

## Project Overview

**House of Dogs** adalah CMS direktori multilingual untuk dog shelter dan dog services (Tierheime, Hundebetreuung) di Jerman. Dibangun dari nol berdasarkan 4 dokumen perancangan: `PRD.md`, `Arsitektur.md`, `design.md`, `setup.md`.

- **URL Dev**: http://localhost:3000 (EN default), http://localhost:3000/de (Jerman)
- **Admin**: http://localhost:3000/admin
- **Login Admin**: `admin@houseofdogs.local` / `Admin123!`
- **Login Editor**: `editor@houseofdogs.local` / `Editor123!`

## Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | Next.js 15.5 (App Router, React 19, TypeScript strict) |
| Styling | Tailwind CSS v4 (`@theme` tokens, `@utility` untuk base classes) |
| Database | Supabase PostgreSQL (transaction pooler) |
| ORM | Prisma 6.x |
| Auth | Custom: scrypt + DB sessions, httpOnly cookies |
| AI | Provider-agnostic: MiMo (aktif), Gemini, OpenAI, DeepSeek, Custom |
| Markdown | `marked` (render + sanitize) |
| File parsing | `xlsx` (SheetJS) untuk bulk import |

## Quick Start

```bash
npm install
npm run db:push     # sync schema ke Supabase (gunakan session pooler jika hang — lihat Known Issues)
npm run db:seed     # seed data awal
npm run dev         # http://localhost:3000
```

**PENTING**: Jangan jalankan `npm run build` atau `npx next build` saat dev server berjalan — ini korup cache `.next` (error "Cannot find module './NNN.js'"). Gunakan `npx tsc --noEmit` untuk verifikasi type-safe. Jika cache korup: kill semua node process → `rm -rf .next` → restart dev.

## Database (Supabase)

- **Project ref**: `hjxgxobxxaqpbhhzjmec` (region: eu-central-1, Frankfurt)
- **Connection**: Transaction pooler `aws-0-eu-central-1.pooler.supabase.com:6543` dengan `pgbouncer=true&connection_limit=5&pool_timeout=30`
- **Password DB**: tersimpan di `.env` (jangan commit)
- **Direct host** (`db.*.supabase.co`) tidak resolve dari jaringan ini (IPv6-only)

### Schema (24+ models)

Core: `User`, `Session`, `Locale`, `SiteSetting`, `ContentItem`, `ContentTranslation`, `ContentRevision`, `Category`, `CategoryTranslation`, `ContentCategory`, `Listing`, `ListingTranslation`, `ListingCategory`, `ListingAttribute`, `ListingHour`, `SeoMetadata`, `Redirect`, `MediaAsset`

AI: `AiProviderConfig`, `AiGenerationJob`, `AiGenerationOutput`

Pipeline (KDDE): `EnrichmentPipeline`, `KnowledgeSnapshot`, `PlaceEntity`, `EntityRelationship`, `AiContent`, `PipelineJob`

System: `AuditLog`

## Project Structure

```
src/
├── app/
│   ├── (site)/[locale]/           # Situs publik (locale-aware, fallback EN)
│   │   ├── page.tsx               # Homepage (hero, search, kategori, featured, artikel)
│   │   ├── directory/             # Index + [slug] detail (desain card-based modern)
│   │   ├── articles/              # Blog
│   │   ├── categories/[slug]/
│   │   └── [slug]/page.tsx        # CMS pages (about, contact, privacy, dll)
│   ├── (admin)/admin/             # Panel admin
│   │   ├── login/
│   │   ├── (dash)/                # Shell dengan sidebar + topbar
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── articles/          # Editor (locale tabs, revisions, SEO panel)
│   │   │   ├── pages/
│   │   │   ├── listings/          # Editor + moderation queue
│   │   │   ├── categories/
│   │   │   ├── languages/         # Enable/disable locale + auto-translate
│   │   │   ├── ai/                # AI Studio (4 tabs)
│   │   │   ├── settings/          # Branding + AI keys + behavior
│   │   │   ├── users/
│   │   │   └── audit/
│   │   └── layout.tsx             # HTML shell (favicon dari /api/favicon)
│   ├── api/
│   │   ├── favicon/route.ts       # Dynamic favicon dari DB
│   │   └── site-logo/route.ts     # Dynamic logo dari DB
│   ├── sitemap.ts / robots.ts
├── components/
│   ├── public/                    # SiteHeader, SiteFooter, ListingCard, dll
│   └── admin/                     # Sidebar, ContentEditor, ListingEditor,
│                                   # AiStudio, ImportTab, PipelinePanel, dll
├── lib/
│   ├── ai/                        # Provider abstraction + prompts + jobs
│   │   ├── provider.ts            # resolveProvider() — DB key > env key
│   │   ├── gemini.ts / openai-compatible.ts / mock.ts
│   │   ├── prompts.ts             # SEO-enhanced prompts (E-E-A-T, GEO)
│   │   └── jobs.ts                # Job runner (listing, translation, page, import)
│   ├── pipeline/                  # KDDE Enrichment Pipeline (7 stages)
│   │   ├── types.ts               # Stage definitions
│   │   └── pipeline.ts            # Runner dengan multi-locale support
│   ├── actions/                   # Server actions ("use server")
│   │   ├── auth.ts / content.ts / listings.ts / categories.ts
│   │   ├── languages.ts / ai.ts / settings.ts / users.ts
│   │   ├── import.ts              # Bulk import dari xlsx/csv
│   │   └── pipeline.ts            # Trigger pipeline (single + bulk)
│   ├── auth/                      # Session (scrypt) + RBAC (5 roles)
│   ├── content.ts / listings.ts   # Public read models dengan locale fallback
│   ├── seo.ts / jsonld.tsx        # Metadata builder + structured data
│   ├── settings.ts                # Site settings (DB, locale-aware)
│   ├── markdown.ts                # marked + sanitizer
│   ├── slug.ts                    # slugify dengan German transliteration
│   ├── audit.ts / db.ts / fonts.ts
├── middleware.ts                  # Locale prefix redirect (/ → /en)
└── constants.ts
prisma/
├── schema.prisma
└── seed.ts                        # 10 Tierheim + 5 artikel + 5 halaman + kategori
```

## AI Provider Configuration

**Aktif**: MiMo (model `mimo-v2.5`, API key tersimpan di DB via Settings UI)

API keys dapat diinput via **Admin → Settings → AI provider** (disimpan di `site_settings` sebagai `ai_key_{provider}`). Resolver: DB key → env key → error.

Providers tersedia: Gemini, OpenAI, DeepSeek, MiMo (SiliconFlow), Custom (OpenAI-compatible). Mock telah **dihapus dari UI** (masih ada di code sebagai fallback internal).

## Features Implemented

### ✅ Situs Publik
- Homepage dengan hero search, kategori cards, featured shelters, artikel terbaru, trust strip
- Directory index dengan filter (kategori, kota, negara bagian, verified) + sort + pagination
- **Detail listing baru (desain modern)**: hero 2-kolom (info + foto), action bar (telepon/rute/website), sticky sidebar (lokasi, jam buka dengan indikator buka/tutup, kontak, amenities), konten utama (highlights AI, services, deskripsi, FAQ accordion, similar places)
- Blog dengan TOC, related articles, JSON-LD
- CMS pages (About, Contact, Privacy, Terms, Disclaimer)
- Language switcher (EN/DE) dengan hreflang per-translation
- SEO lengkap: canonical, hreflang, OG/Twitter, sitemap per-locale, robots, JSON-LD (AnimalShelter, Article, Breadcrumb)
- Logo dan favicon dinamis dari database (upload via Settings)

### ✅ Admin Panel
- Auth (scrypt + sessions) + RBAC 5 roles + audit log
- Dashboard dengan stats, translation coverage, AI jobs, recent activity
- Article/Page editor: locale tabs, Markdown + preview, revisions (restore), workflow (draft → review → approve → publish/schedule), SEO panel dengan character counters
- Listing editor: semua field + moderation queue + **PipelinePanel** (7-stage enrichment)
- Categories per type dan language
- Languages: enable/disable, add locale, auto-translate missing content
- AI Studio (4 tabs): Generate shelter, Auto-translate, Generate core pages, **Bulk Import** (.xlsx/.csv)
- Settings: Branding (upload logo/favicon), AI provider dengan input API key per provider, AI behavior toggles
- Users & roles management

### ✅ AI Content Generation
- Provider-agnostic dengan prompts SEO-enhanced (E-E-A-T, GEO, Local SEO dari skills seo-geo/sxo/page/content/schema)
- Generate shelter listing dari brief
- Auto-translate missing content (EN → semua locale aktif)
- Auto-translate on publish (setting toggle)
- Generate core pages (about, contact, privacy, terms, disclaimer)
- Bulk import dari xlsx/csv dengan auto-column mapping (Google Maps export format)
- Auto-create categories dari file data
- Batch processing (10 listings per job)

### ✅ Enrichment Pipeline (KDDE — 7 Stages)
1. **enrich** — Knowledge snapshot dari listing data
2. **entities** — Ekstrak services, amenities, topics
3. **relationships** — Link ke kategori + related listings se-kota
4. **ai** — Generate content untuk SEMUA locale aktif (EN + DE)
5. **seo** — SEO metadata + E-E-A-T score per locale
6. **media** — Validasi cover image
7. **publish** — Safety guard (content ≥ 100 chars) → publish + update translations

Fitur: resume dari tahap gagal, retry, bulk trigger ("🚀 Enrich All Drafts"), job queue tracking (`PipelineJob`), AI content tersimpan di `AiContent` per locale.

## Data Overview (per 2026-08-16)

- 651 dog day care dari file Excel user (via Bulk Import, status draft/published)
- Kategori auto-created: "Dog day care center", "Dog care"
- 10 Tierheim manual (seed): 8 published, 1 pending_review, 1 suspended
- 5 artikel EN (2 dengan terjemahan DE manual)
- 5 CMS pages
- Locale: EN (default), DE (enabled), FR/ES/TR (disabled)

## Brand Identity

- **Warna**: Amber (#D4920B) — scale di `globals.css` `@theme`
- **Logo**: Dog ears forming house roof (upload via Settings → Branding)
- **Font**: Inter (body) + Fraunces (display) via next/font
- **Surface**: #FFFBEB (warm cream)

## Known Issues & Workarounds

| Masalah | Solusi |
|---|---|
| `next build` saat dev server running → cache korup | Kill semua node → `rm -rf .next` → `npm run dev` |
| Prisma DLL EPERM saat generate | Schema tidak berubah → abaikan; kalau berubah: kill node dulu |
| `prisma db push` hang dengan transaction pooler (6543) | Gunakan session pooler (5432): override `DATABASE_URL` untuk push saja |
| Supabase session pooler EMAXCONNSESSION (15 client cap) | Sudah diperbaiki dengan transaction mode + `connection_limit=5` |
| Base64 logo/favicon di RSC payload > 1MB | Sudah diperbaiki: gambar via `/api/site-logo` dan `/api/favicon`, hanya boolean flag di props |
| `next build` perlu `--skip-generate` saat dev running | `npx next build` langsung (skip prisma generate jika schema tidak berubah) |

## Next Steps (TODO)

- [ ] **Media library dengan upload flow** (FR-09) — saat ini hanya URL-based cover images
- [ ] **Redirect manager UI** (FR-11) — model `Redirect` sudah ada, belum ada UI
- [ ] **E2E test suite** (Playwright) untuk critical flows
- [ ] **CI pipeline** (lint, typecheck, build)
- [ ] **Real provider smoke tests** (Gemini/OpenAI/DeepSeek) — hanya MiMo dan mock yang teruji
- [ ] **Worker untuk AI jobs** jika deploy ke serverless (Vercel) — saat ini in-process
- [ ] **Search upgrade** ke PostgreSQL FTS atau dedicated engine saat volume besar
- [ ] **Self-service business claims** (FR-13)
- [ ] **Reviews dan ratings** (FR-14)
- [ ] Deploy ke Vercel + custom domain

## Important Patterns

### Locale Fallback
Konten selalu fallback ke English jika terjemahan tidak ada, dengan banner kuning "Dieser Inhalt wird auf Englisch angezeigt". Fungsi: `pickTranslation()` di `src/lib/content.ts`.

### AI Output Safety
- AI output SELALU disimpan sebagai draft (kecuali `auto_publish_translations = true`)
- Publish blockers: title, body ≥ 50 chars (artikel), description ≥ 100 chars (listing)
- Legal pages selalu require human review

### SEO hreflang
`buildMetadata()` di `src/lib/seo.ts` menerima `languages` override untuk exact per-translation URLs. Sitemap generate per-translation dengan alternates.

### Server Actions
Semua mutations via server actions di `src/lib/actions/*.ts` dengan `"use server"` directive. Setiap action memvalidasi permission via `requirePermission()`.

### Import Column Mapping
`ImportTab.tsx` memiliki `COLUMN_MAP` yang mengenali format Google Maps export (title, address_info_city, rating JSON, services JSON, dll) + format generik (name, city, phone). JSON columns di-parse otomatis.

## Environment Variables (.env)

```env
DATABASE_URL="postgresql://postgres.hjxgxobxxaqpbhhzjmec:[PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true&connection_limit=5&pool_timeout=30"
DEFAULT_LOCALE=en
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SESSION_SECRET=change-me-in-production
SESSION_TTL_DAYS=14
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=4096
```

AI API keys diatur via **Admin → Settings** (disimpan di database, bukan .env).

---

*Dokumen ini dibuat pada 2026-08-16. Update saat ada perubahan arsitektur atau fitur besar.*
