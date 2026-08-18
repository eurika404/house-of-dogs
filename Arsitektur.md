# Arsitektur — Directory CMS berbasis Next.js Contrails

## 1. Tujuan

Dokumen ini mendefinisikan arsitektur target untuk mengembangkan template `nextjs-contrails` menjadi CMS directory multilingual dengan:

- Admin panel untuk artikel, halaman, SEO, listing, media, pengguna, bahasa, dan AI.
- Website publik dengan locale default `en`.
- Direktori listing yang dapat dicari, difilter, dan dibuka melalui halaman detail.
- AI content generation terdokumentasi pada `AI-CONTENT-GENERATION.md` dan diintegrasikan melalui provider abstraction.
- Draft, review, publish, scheduling, revision, audit, dan fallback content.

> Catatan: URL repository yang diberikan tidak dapat diambil secara langsung pada sesi ini. Arsitektur menggunakan struktur Next.js yang tampak pada dokumentasi proyek dan standar App Router; lakukan audit file aktual sebelum implementasi final.

## 2. Prinsip Arsitektur

1. **Content-first** — semua konten editorial memiliki status, revision, slug, locale, metadata SEO, dan histori perubahan.
2. **Default English** — `en` adalah locale default dan fallback utama.
3. **Locale-aware** — konten, URL, metadata, arah teks, dan sitemap mengikuti locale.
4. **Server-first** — query publik dan mutation sensitif berjalan di server; API route atau Server Action tetap memvalidasi permission.
5. **Provider-agnostic AI** — Gemini, DeepSeek, MiMo, OpenAI, dan endpoint OpenAI-compatible memakai interface yang sama.
6. **SEO by design** — canonical, hreflang, structured data, sitemap, robots, redirect, dan metadata adalah bagian dari model content.
7. **Review before publish** — AI tidak boleh langsung menerbitkan konten tanpa policy eksplisit.
8. **Progressive complexity** — mulai dari monolith modular, lalu pisahkan worker/search service jika skala memerlukannya.

## 3. High-Level Components

```text
Browser
├── Public Website: /[locale]/...
└── Admin Panel: /admin/...
        │
        ▼
Next.js App Router
├── Server Components: read model, SEO metadata, pages
├── Client Components: editors, tables, filters, generation progress
├── Route Handlers / Server Actions: mutations
├── Middleware: locale, auth guard, redirects
├── Domain Services: content, listing, SEO, media, AI, publishing
└── Validation & Authorization: Zod + RBAC
        │
        ├── PostgreSQL / Supabase
        ├── Object Storage: images and documents
        ├── AI Providers: Gemini/OpenAI-compatible adapters
        ├── Search: PostgreSQL FTS initially; external search later
        ├── Queue/Worker: AI generation, image processing, indexing
        └── Observability: logs, audit events, usage metrics
```

## 4. Recommended Folder Structure

```text
src/
├── app/
│   ├── [locale]/
│   │   ├── page.tsx
│   │   ├── articles/[slug]/page.tsx
│   │   ├── directory/page.tsx
│   │   ├── directory/[slug]/page.tsx
│   │   ├── categories/[slug]/page.tsx
│   │   ├── about/page.tsx
│   │   └── ...
│   ├── admin/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── articles/...
│   │   ├── listings/...
│   │   ├── media/...
│   │   ├── seo/...
│   │   ├── settings/...
│   │   └── setup/...
│   ├── api/
│   │   ├── admin/...
│   │   ├── public/...
│   │   └── webhooks/...
│   ├── sitemap.ts
│   ├── robots.ts
│   └── layout.tsx
├── components/
│   ├── admin/
│   ├── content/
│   ├── directory/
│   ├── seo/
│   └── ui/
├── lib/
│   ├── auth/
│   ├── db/
│   ├── i18n/
│   ├── ai/
│   ├── content/
│   ├── directory/
│   ├── seo/
│   ├── media/
│   ├── search/
│   └── audit/
├── schemas/
├── types/
└── middleware.ts
```

## 5. Domain Modules

### 5.1 Identity and Access

- `users`, `roles`, `permissions`, `user_roles`.
- Roles minimum: `owner`, `admin`, `editor`, `author`, `reviewer`, `listing_manager`.
- Permission examples: `article.create`, `article.publish`, `listing.approve`, `settings.manage`, `ai.generate`.
- Admin routes menggunakan session server-side dan authorization per action.

### 5.2 Content Management

Konten editorial mencakup artikel, halaman statis, homepage sections, legal pages, FAQ, dan reusable blocks.

Lifecycle:

```text
Draft → In Review → Approved → Scheduled → Published → Archived
```

Setiap content item memiliki revision immutable atau semi-immutable untuk rollback. Jangan menimpa revision published secara destruktif.

### 5.3 Directory Listings

Listing adalah entitas terpisah dari artikel karena memiliki field terstruktur, status moderasi, lokasi, kontak, taxonomy, gambar, dan kemungkinan klaim bisnis.

Lifecycle:

```text
Draft → Pending Review → Approved → Published → Suspended/Archived
```

### 5.4 SEO

SEO service menghasilkan:

- title dan description per locale.
- canonical URL.
- hreflang alternates.
- Open Graph/Twitter metadata.
- JSON-LD untuk Article, Organization, BreadcrumbList, LocalBusiness atau tipe listing yang sesuai.
- XML sitemap terpisah untuk pages, articles, listings, dan locales.
- redirect manager dan 404 monitoring.

### 5.5 AI Generation

Gunakan kontrak umum:

```ts
interface AiProvider {
  generate(input: AiGenerationInput): Promise<AiGenerationResult>
}
```

AI generation berjalan melalui job dengan status `queued`, `running`, `completed`, `partial`, atau `failed`. Simpan prompt version, provider, model, token usage, locale, source brief, output, dan reviewer.

Detail endpoint, provider, halaman yang digenerate, key `page_{slug}_{locale}`, serta setup wizard mengikuti `AI-CONTENT-GENERATION.md`. [file:1]

## 6. Data Model

### Core tables

- `users`, `roles`, `permissions`, `user_roles`.
- `locales`: code, name, native_name, direction, enabled, is_default.
- `site_settings`: key, value, locale, type, updated_by.
- `content_items`: type, status, author_id, published_at, scheduled_at.
- `content_translations`: content_id, locale, title, slug, excerpt, body, status.
- `content_revisions`: translation_id, version, snapshot, created_by, change_note.
- `seo_metadata`: entity_type, entity_id, locale, title, description, canonical, robots, schema_json.
- `categories`, `tags`, `content_taxonomies`.
- `listings`: name, slug, description, status, owner_id, address, lat, lng, website, phone, email.
- `listing_translations`: listing_id, locale, name, description, short_description.
- `listing_categories`, `listing_attributes`, `listing_hours`, `listing_media`.
- `media_assets`: storage_key, url, alt_text, width, height, mime_type, uploaded_by.
- `ai_generation_jobs`, `ai_generation_outputs`, `ai_provider_configs`.
- `redirects`, `audit_logs`, `search_documents`.

### Important constraints

- Unique `(entity_id, locale, slug)` untuk URL.
- Hanya satu locale default aktif.
- Slug lowercase, URL-safe, dan reserved-word protected.
- Status publish memerlukan title, body/description, slug, SEO validation, dan locale.
- Listing publish memerlukan nama, kategori, deskripsi minimum, dan field kontak/lokasi sesuai jenisnya.

## 7. Request and Publishing Flow

### Public page

```text
Request /en/articles/example
 → middleware validates locale
 → server component loads published translation
 → resolves SEO and related content
 → renders structured data
 → cache/revalidate by content tag
```

### Admin publish

```text
Editor saves draft
 → Zod validation
 → permission check
 → create revision
 → reviewer approves
 → publish transaction
 → invalidate cache tags
 → update sitemap/search index
 → write audit event
```

### AI generation

```text
Admin submits brief + locales + target
 → create generation job
 → worker calls provider with retry/backoff
 → validate structured output
 → save output as draft
 → editor reviews/edits
 → publish manually or by approved policy
```

## 8. Caching and Search

- Gunakan cache tags per `content:{id}`, `locale:{code}`, `listing:{id}`, dan `sitemap:{type}`.
- Draft tidak boleh masuk public cache.
- Implementasi awal search memakai PostgreSQL full-text search dan filter indexed.
- Bila volume listing besar atau kebutuhan geo-search meningkat, tambahkan Typesense, Meilisearch, atau Elasticsearch tanpa mengubah domain API.

## 9. Security

- Simpan API keys hanya di server-side environment atau encrypted settings.
- Jangan kirim provider key ke browser.
- Rate-limit login, generation, upload, public search, dan form submission.
- Sanitasi HTML/Markdown sebelum rendering.
- Validasi MIME dan ukuran file; gunakan signed upload URL.
- Audit semua publish, delete, permission, AI config, dan settings changes.
- Terapkan RLS bila menggunakan Supabase dan jangan mengandalkan RLS sebagai satu-satunya authorization layer.

## 10. Deployment

Baseline:

- Next.js app pada Vercel atau Node runtime.
- Supabase PostgreSQL + Auth + Storage.
- Worker terpisah untuk job AI dan media bila generation bersifat asynchronous.
- Redis/queue opsional untuk retry dan concurrency.
- CI: lint, typecheck, test, migration check, build.
- Environments: local, staging, production.

## 11. Non-Functional Targets

- Public pages server-rendered dan dapat di-cache.
- Admin table tetap responsif pada pagination server-side.
- Semua mutation idempotent dengan request/job key.
- AI jobs memiliki retry terbatas, timeout, cancellation, dan partial result.
- Backup database dan media terjadwal.
- Logs memiliki correlation ID tanpa menyimpan secret atau data sensitif yang tidak perlu.

## 12. Migration Strategy

1. Audit template: routes, components, styling, existing Supabase schema, auth, and i18n.
2. Pertahankan public UI existing sebagai shell.
3. Tambahkan database migration untuk locale, users, content, listing, SEO, media, jobs, audit.
4. Buat admin layout dan RBAC.
5. Migrasikan `site_settings` lama secara backward-compatible.
6. Tambahkan article CMS lalu listing CMS.
7. Integrasikan SEO metadata dan public routes.
8. Integrasikan AI job berdasarkan dokumentasi yang tersedia.
9. Tambahkan indexing, observability, dan test end-to-end.

## 13. Open Decisions

- Auth provider final: Supabase Auth atau Auth.js.
- Editor: Markdown, Tiptap, atau Lexical.
- Storage: Supabase Storage atau S3-compatible.
- Search: PostgreSQL atau dedicated engine.
- Listing ownership: admin-only atau self-service claim.
- Geo features: sederhana berdasarkan city atau radius/map search.
- AI generation: synchronous MVP atau worker sejak awal.
