# PRD — Multilingual Directory CMS

## 1. Ringkasan Produk

Produk ini mengubah template Next.js Contrails menjadi platform CMS directory yang memungkinkan admin mengelola website multilingual, artikel, halaman, SEO, media, dan listing direktori. Website menggunakan English sebagai bahasa default, sementara admin dapat mengaktifkan dan mengelola bahasa lain dari panel settings.

AI Content Generation menjadi fitur produktivitas utama. Konten yang dihasilkan AI selalu masuk ke draft/review flow, dapat diedit, diterjemahkan, diregenerate, dan diterbitkan berdasarkan permission.

## 2. Masalah

- Website directory membutuhkan pengelolaan listing terstruktur, bukan hanya halaman statis.
- Admin membutuhkan satu tempat untuk menulis artikel dan mengontrol SEO tanpa mengubah kode.
- Website multilingual sering tidak konsisten antara URL, translation, metadata, dan fallback.
- AI generation perlu workflow yang aman, dapat diaudit, dan tidak menimpa konten published secara tidak sengaja.
- Tim memerlukan status editorial dan moderation yang jelas.

## 3. Tujuan dan Non-Tujuan

### Tujuan

1. Menyediakan admin panel production-ready untuk content dan directory management.
2. Menjadikan `en` sebagai locale default.
3. Memungkinkan locale diaktifkan dari admin panel.
4. Menyediakan article/page/listing CRUD dengan draft, review, publish, schedule, archive, dan revision.
5. Menyediakan SEO controls per content dan global technical SEO.
6. Mengintegrasikan AI generation yang mengikuti `AI-CONTENT-GENERATION.md`.
7. Menghasilkan public directory yang searchable, filterable, dan SEO-friendly.

### Non-tujuan v1

- Marketplace dengan pembayaran listing.
- Social network atau user-generated review kompleks.
- Mobile native app.
- Advanced map clustering dan real-time geolocation.
- AI yang otomatis menerbitkan konten tanpa review.
- Full DAM enterprise dengan video transcoding.

## 4. Personas

### Owner/Admin

Mengatur brand, bahasa, integrasi, user, permission, AI provider, dan publish policy.

### Editor/SEO Manager

Menulis artikel, mengoptimalkan metadata, mengelola taxonomy, preview, dan submit review.

### Reviewer

Memeriksa kualitas, fakta, legal, bahasa, dan SEO sebelum publish.

### Listing Manager

Memasukkan, memverifikasi, memperbarui, dan memoderasi listing.

### Visitor

Mencari listing, membaca artikel, mengganti bahasa, dan menghubungi bisnis.

## 5. User Stories

- Sebagai admin, saya dapat mengaktifkan Bahasa Indonesia tanpa mengubah kode.
- Sebagai editor, saya dapat membuat artikel berbahasa English, menyimpan draft, melihat preview, dan mengirimkannya untuk review.
- Sebagai SEO manager, saya dapat mengatur title, description, canonical, robots, OG image, dan schema per locale.
- Sebagai listing manager, saya dapat membuat listing dengan kategori, lokasi, jam buka, kontak, atribut, dan media.
- Sebagai reviewer, saya dapat melihat revision, komentar internal, dan perubahan sebelum menyetujui publish.
- Sebagai admin, saya dapat memasukkan brief lalu membuat konten untuk beberapa halaman dan bahasa sebagai draft.
- Sebagai visitor, saya dapat mencari direktori dan melihat halaman detail dalam locale yang dipilih.
- Sebagai visitor, saya tetap melihat konten English jika translation locale belum tersedia, dengan fallback yang terkontrol.

## 6. Scope MVP

### Epic A — Foundation and access

**Requirements**

- Integrate existing authentication or implement secure admin authentication.
- Admin route guard.
- RBAC with owner, admin, editor, reviewer, listing manager.
- Audit log for important mutations.
- Environment configuration for database, storage, AI, and email if required.

**Acceptance criteria**

- Unauthorized user cannot access `/admin`.
- User without permission cannot publish or manage settings.
- Every publish, archive, delete, permission, and AI configuration change creates an audit event.

### Epic B — Languages and localization

**Requirements**

- Locale registry with code, display name, native name, direction, enabled state, and default flag.
- Default locale is `en`.
- Enable/disable locale from admin.
- Public URLs use `/{locale}/...`.
- Language switcher preserves current route where translation exists.
- Missing translation falls back to English according to configured policy.
- Translation completeness indicator in admin.

**Acceptance criteria**

- Enabling `id` makes valid public routes available without redeploying content.
- Only one default locale can exist.
- Locale metadata and hreflang are generated for published translations.
- Disabled locales are not indexable or publicly accessible except preview.

### Epic C — Article and page CMS

**Requirements**

- Create/edit/delete/archive articles and static pages.
- Fields: title, slug, excerpt, body, author, category, tags, featured image, locale, status.
- Statuses: draft, in review, approved, scheduled, published, archived.
- Autosave draft and revision history.
- Preview before publish.
- Schedule publication.
- Duplicate/translate content into enabled locale.
- Bulk list filters and pagination.

**Acceptance criteria**

- An editor can create an article and save it as draft.
- Publish is blocked when required fields are missing.
- Published article has stable canonical URL and metadata.
- Updating a published article creates a revision and does not destroy rollback ability.
- Schedule publishes at configured time and invalidates relevant cache.

### Epic D — SEO management

**Requirements**

- Global site title, description, logo, social defaults, robots policy.
- Per-page/per-article/per-listing SEO title, description, canonical, robots, OG image, schema.
- SEO templates for article, listing, category, and locale.
- XML sitemap and robots endpoint.
- Hreflang alternates.
- Redirect CRUD with source, destination, status, and notes.
- Basic SEO validation.

**Acceptance criteria**

- Every indexable published URL has canonical metadata.
- Sitemap excludes drafts, archived records, disabled locales, and noindex pages.
- Redirect lookup supports old article/listing slugs.
- Structured data is valid JSON-LD and entity-specific.

### Epic E — Directory listing

**Requirements**

- Listing CRUD with moderation status.
- Fields: name, slug, category, localized description, address, city, region, country, coordinates, phone, email, website, hours, attributes, verification, media.
- Listing categories, locations, and custom attributes.
- Search by keyword.
- Filters by category, location, attributes, verified, and open-now where hours exist.
- Listing detail page with related listings.
- Admin moderation queue.
- Optional report/update request stored for review.

**Acceptance criteria**

- Listing cannot publish without configured required fields.
- Visitor can search and filter published listings.
- Listing detail renders contact/location information and metadata.
- Suspended listings disappear from public results and sitemap.
- Admin can move listing from pending review to published or rejected with an internal note.

### Epic F — AI Content Generation

**Requirements**

- Setup wizard at `/admin/setup` or equivalent AI Studio flow.
- Brief fields: directory name, brand, tagline, niche, description, address, city, state/region, country, contact, audience, tone, USP.
- Generate content for homepage, About, Contact, Privacy, Terms, and Disclaimer.
- Generate for all selected enabled locales, with a configurable maximum.
- Support configured providers: Gemini, DeepSeek, MiMo, OpenAI, and custom OpenAI-compatible endpoint.
- Store generation job, provider, model, prompt version, locale, output, error, and usage.
- Save output as draft or pending review.
- Per-output edit, regenerate, accept, discard, and retry.
- Preserve existing documentation contract, including locale keys such as `page_about_en` where compatibility is needed. [file:1]

**Acceptance criteria**

- Admin cannot generate for disabled locale.
- A failed locale does not erase successful locale outputs.
- Generation can be retried at page/locale granularity.
- Published content remains unchanged until an authorized user publishes the reviewed output.
- Provider credentials are never exposed to client-side code.
- AI-generated legal content displays a review warning.

### Epic G — Media

**Requirements**

- Upload images through signed or authenticated flow.
- Store metadata, dimensions, MIME, alt text, caption, focal point optional.
- Media picker for articles, pages, listings, and SEO social image.
- Image validation, optimization, and deletion policy.

**Acceptance criteria**

- Upload rejects invalid MIME and oversized files.
- Public image has accessible alt text or explicit decorative flag.
- Deleted media cannot break published content without warning.

### Epic H — Admin dashboard and observability

**Requirements**

- Counts for drafts, review queue, published records, scheduled records, missing translations, SEO warnings, and AI jobs.
- Recent audit activity.
- Error states and retry actions.
- Basic generation usage and failure metrics.

**Acceptance criteria**

- Dashboard values respect user permissions.
- Clicking a metric opens the corresponding filtered view.
- Failed background jobs are visible and actionable.

## 7. Information Architecture

### Public routes

```text
/{locale}/
/{locale}/directory
/{locale}/directory/{listing-slug}
/{locale}/categories/{category-slug}
/{locale}/locations/{location-slug}
/{locale}/articles
/{locale}/articles/{article-slug}
/{locale}/about
/{locale}/contact
/{locale}/privacy
/{locale}/terms
/{locale}/disclaimer
```

### Admin routes

```text
/admin
/admin/articles
/admin/articles/new
/admin/articles/[id]
/admin/pages
/admin/listings
/admin/listings/new
/admin/listings/[id]
/admin/media
/admin/seo
/admin/languages
/admin/users
/admin/settings
/admin/setup
/admin/ai/jobs
```

## 8. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Admin authentication and RBAC | Must |
| FR-02 | Locale management with English default | Must |
| FR-03 | Article/page CRUD and workflow | Must |
| FR-04 | SEO metadata and technical SEO | Must |
| FR-05 | Listing CRUD and moderation | Must |
| FR-06 | Public directory search/filter | Must |
| FR-07 | AI generation for core pages | Must |
| FR-08 | Revision and audit trail | Must |
| FR-09 | Media library | Should |
| FR-10 | Scheduling | Should |
| FR-11 | Redirect manager | Should |
| FR-12 | External search engine | Later |
| FR-13 | Self-service business claims | Later |
| FR-14 | Reviews and ratings | Later |

## 9. Data and Workflow Rules

- `en` is the fallback locale and cannot be disabled while it is default.
- A translation is a separate editable record linked to the canonical content entity.
- Slug uniqueness is scoped by content type and locale.
- Draft and preview URLs must not be indexable.
- Only approved/published records enter public search index.
- AI output is never treated as verified factual content automatically.
- Legal pages generated by AI require human review before publication.
- Deleting a published entity should normally archive it and create a redirect rather than hard-delete it.

## 10. Non-Functional Requirements

### Performance

- Public pages should use server rendering and cache/revalidation.
- Admin lists use server-side pagination and filtering.
- Search response target: p95 under 500 ms for initial PostgreSQL implementation under expected MVP load.
- AI generation is asynchronous for multi-page/multi-locale requests.

### Security

- Server-only provider secrets.
- RBAC on every mutation.
- Input validation with schema validation.
- Sanitized editor output.
- Rate limiting on auth, upload, search, and AI endpoints.
- Audit sensitive actions.

### Accessibility

- Target WCAG 2.2 AA.
- Keyboard support, focus management, semantic markup, labels, alt text, and RTL testing.

### Reliability

- Retry transient AI/provider failures with bounded backoff.
- Preserve partial generation results.
- Database migrations versioned and reversible where practical.
- Backup database and media.

## 11. Analytics and Success Metrics

### Product metrics

- Time from login to first published article.
- Percentage of content with complete SEO fields.
- Number of published listings.
- Search-to-detail click-through rate.
- Translation coverage by locale.
- AI generation success rate and average review/edit time.
- Review queue aging.

### Initial targets

- Admin can publish first article in under 10 minutes after setup.
- At least 95% of published indexable URLs pass required metadata validation.
- At least 90% of AI jobs finish without manual technical retry.
- No published content is lost during regeneration or revision.

## 12. Release Plan

### Phase 0 — Audit and foundation

- Audit template, existing routes, Supabase schema, i18n, auth, styling, and deployment.
- Establish migrations, environment variables, coding standards, and test harness.

### Phase 1 — MVP CMS

- Auth/RBAC.
- Languages.
- Articles/pages.
- SEO metadata.
- Public article routes.
- Dashboard basics.

### Phase 2 — Directory

- Listing model/editor.
- Moderation queue.
- Public search/filter/detail.
- Listing SEO and sitemap.

### Phase 3 — AI Studio

- Provider abstraction.
- Setup wizard.
- Multi-locale generation jobs.
- Review and revision integration.
- Usage/error monitoring.

### Phase 4 — Hardening

- Media optimization.
- Redirect manager.
- E2E tests.
- Accessibility audit.
- Performance profiling.
- Backup/restore drill.

## 13. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Existing template structure differs from assumptions | High | Audit repo before coding; use adapter layer |
| AI produces inaccurate or legally unsafe content | High | Draft-only default, human review, warnings, revision |
| Translation quality varies by provider | Medium | Locale review status, regenerate per locale, glossary |
| Search performance degrades with listing volume | Medium | Indexed queries first; abstract search repository for later engine |
| Locale changes create broken URLs | High | Redirects, slug history, hreflang tests |
| Admin permissions are too broad | High | Action-level RBAC and audit logs |
| Media deletion breaks content | Medium | Usage checks, soft delete, replacement warning |

## 14. Definition of Done

A feature is done when:

- Functional requirements and acceptance criteria pass.
- Authorization and validation are implemented server-side.
- Empty, loading, error, and unauthorized states exist.
- Public metadata/SEO behavior is tested.
- Locale behavior is tested for English and at least one additional locale.
- Database migration and rollback notes are included.
- Automated tests cover critical workflow.
- Documentation is updated.
- No secrets are committed.

## 15. Suggested First Backlog

1. Repository and schema audit.
2. Define final database provider and auth strategy.
3. Add `locales`, `content_items`, `content_translations`, `seo_metadata`, and `audit_logs` migrations.
4. Implement admin shell and RBAC.
5. Implement article editor with draft/revision/preview.
6. Implement SEO panel and public article metadata.
7. Implement listing schema and listing editor.
8. Implement public directory search/detail.
9. Implement AI provider interface and asynchronous job table.
10. Migrate setup wizard behavior from `AI-CONTENT-GENERATION.md`.
11. Add E2E tests for locale switching, publish workflow, listing moderation, and AI draft generation.
