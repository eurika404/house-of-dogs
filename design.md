# Design — Directory CMS dan Admin Panel

## 1. Design Goals

- Admin dapat mengelola artikel, halaman, SEO, listing, media, bahasa, dan AI dari satu panel.
- UI publik mempertahankan karakter visual template Contrails, tetapi struktur informasi diperluas menjadi content platform.
- Default locale adalah English (`en`); language switcher terlihat di header dan admin settings.
- Editor memperoleh feedback jelas: status, autosave, validation, preview, revision, dan publish readiness.
- Listing mudah ditemukan melalui search, category, location, filter, dan halaman detail.

## 2. Visual Direction

### Public website

- Nuansa modern, ringan, dan editorial.
- Gunakan whitespace luas, tipografi kontras, card dengan border halus, serta aksen warna brand.
- Homepage menggabungkan hero, search directory, featured listings, latest articles, category navigation, dan CTA.
- Hindari layout terlalu padat; listing card harus dapat dipindai dalam 2–3 detik.

### Admin panel

- Layout desktop-first tetapi tetap usable pada tablet.
- Sidebar tetap di desktop; bottom/compact navigation pada layar kecil.
- Topbar memuat breadcrumb, locale switcher, notifications, preview, dan profile menu.
- Warna status konsisten: draft netral, review amber, published green, suspended/archive red.
- Tabel memakai pagination server-side, bulk actions, saved filters, dan column visibility.

## 3. Information Architecture

### Public navigation

```text
Home
Directory
├── Categories
├── Locations
└── Listing detail
Articles
├── Categories
└── Article detail
About
Contact
Language switcher
```

### Admin navigation

```text
Dashboard
Content
├── Articles
├── Pages
├── Categories & Tags
├── Media
└── Revisions
Directory
├── Listings
├── Categories
├── Locations
├── Attributes
└── Moderation queue
SEO
├── Global settings
├── Templates
├── Redirects
├── Sitemap status
└── SEO audit
AI Studio
├── Generate content
├── Generation jobs
├── Prompts
└── Usage
Settings
├── General
├── Languages
├── Navigation
├── Users & roles
├── Integrations
└── System logs
```

## 4. Public Screens

### 4.1 Homepage

Sections:

1. Header with logo, navigation, locale switcher, and primary CTA.
2. Hero headline, supporting copy, directory search, and optional location selector.
3. Popular categories as compact visual cards.
4. Featured listings with image, name, category, location, rating/attribute, and CTA.
5. Editorial section with latest articles.
6. Trust/benefit strip.
7. Footer with legal pages, social links, language links, and sitemap links.

States:

- Empty search: explain what users can search and show popular categories.
- Loading: skeleton cards.
- Error: retry action and non-blocking message.

### 4.2 Directory index

- Search input with query persistence in URL.
- Filter drawer: category, location, attributes, open now, verified, price/range when relevant.
- Sort: relevance, newest, alphabetical, featured.
- Result count and active filter chips.
- Responsive card grid; list view optional.
- Paginated or infinite load with crawlable pagination fallback.

### 4.3 Listing detail

Above the fold:

- Name, category, verification/status badge, short description.
- Main image gallery.
- Address/location and primary CTA.
- Contact website, phone, email, and social links.

Below:

- Full description.
- Opening hours.
- Features/attributes.
- Map or location block when configured.
- Related listings.
- Report/update listing action.
- Breadcrumb and structured data.

### 4.4 Article detail

- Breadcrumb, category, title, excerpt, author, published date, updated date.
- Hero image with accessible alt.
- Reading width optimized for long-form content.
- Table of contents for headings.
- Related articles and directory CTA.
- Share controls that do not block rendering.

## 5. Admin Screens

### 5.1 Dashboard

Widgets:

- Published articles and listings.
- Drafts awaiting review.
- Scheduled publications.
- Missing translation count.
- SEO issues.
- AI jobs and token usage.
- Recent activity.

Each widget links directly to a filtered view. Dashboard should not become a static report page.

### 5.2 Article list

Columns:

- Title.
- Locale.
- Status.
- Author.
- Category.
- SEO score/readiness.
- Updated date.
- Actions.

Actions:

- Create article.
- Edit.
- Duplicate into locale.
- Preview.
- Submit review.
- Publish/schedule according to permission.
- Archive.

### 5.3 Article editor

Use a two-column desktop layout:

- Main column: title, slug, excerpt, rich editor, block/section controls, featured image.
- Side column: status, locale, author, category/tags, publish controls, SEO panel, revision history.

Editor requirements:

- Autosave draft.
- Unsaved-change warning.
- Markdown or rich-text source toggle if supported.
- Heading hierarchy indicator.
- Internal link insertion.
- Media picker.
- Preview at desktop/mobile widths.
- Translation status per locale.

### 5.4 SEO panel

Tabs:

- Search snippet.
- Social preview.
- Schema.
- Technical.

Fields:

- SEO title with character guidance.
- Meta description with character guidance.
- Focus keyword optional, never used as a sole quality metric.
- Canonical override.
- Robots directive.
- OG image.
- Schema type and JSON preview.

Warnings:

- Missing title/description.
- Duplicate slug.
- Missing alt text.
- Multiple H1.
- No internal links for long-form content.
- Thin content.
- Locale missing translation.

### 5.5 Listing list and moderation

Use queue views:

- All.
- Draft.
- Pending review.
- Published.
- Suspended.
- Missing required fields.

Bulk actions must show a confirmation summary and never silently publish or delete records.

### 5.6 Listing editor

Sections:

1. Identity: name, slug, category, status, verification.
2. Localized copy: name, short description, full description.
3. Contact: website, phone, email, social URLs.
4. Location: address, city, region, country, coordinates.
5. Operational data: hours, price, attributes.
6. Media: logo, gallery, cover image, alt text.
7. SEO: title, description, canonical, schema.
8. Preview and audit history.

### 5.7 Language settings

- Enabled locales list with drag order.
- Default locale locked to one value and initially `en`.
- Native language name and flag/icon.
- RTL setting.
- Translation completeness per content type.
- Option to auto-generate missing translation as draft.
- URL strategy preview: `/{locale}/...`.

### 5.8 AI Studio

- Brief form based on `AI-CONTENT-GENERATION.md`.
- Target selector: homepage, about, contact, legal pages, article, listing description, SEO metadata.
- Locale multi-select.
- Provider/model selector restricted to configured providers.
- Prompt preview and generation cost/usage estimate when available.
- Job progress by page and locale.
- Output review with accept, edit, regenerate, or discard.
- Never replace published content without explicit versioning and permission.

The existing setup wizard generates six core page types and stores locale-specific values using keys such as `page_about_en`; preserve this behavior during migration or provide an adapter. [file:1]

## 6. Components

### Shared UI

- `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Combobox`.
- `DataTable`, `Pagination`, `FilterBar`, `StatusBadge`, `EmptyState`, `Skeleton`.
- `Modal`, `Drawer`, `ConfirmDialog`, `Toast`, `Tabs`, `Breadcrumbs`.
- `RichTextEditor`, `MarkdownEditor`, `MediaPicker`, `LocaleTabs`, `SeoPanel`.

### Public components

- `SiteHeader`, `SiteFooter`, `DirectorySearch`, `ListingCard`, `ListingGrid`, `CategoryCard`.
- `ArticleCard`, `ArticleBody`, `RelatedContent`, `BreadcrumbJsonLd`, `ListingJsonLd`.

## 7. Interaction Rules

- Primary action per screen must be visually dominant and unique.
- Destructive actions use explicit confirmation and explain impact.
- Publish action displays validation blockers before confirmation.
- Autosave shows `Saving`, `Saved`, or `Error — retry`.
- Form errors appear beside fields and in a summary at the top for long forms.
- Filters are reflected in URL so views can be bookmarked and shared.
- Keyboard focus must remain visible; modal focus must be trapped.
- Every image upload requires alt text unless marked decorative.

## 8. Responsive Behavior

| Area | Desktop | Tablet | Mobile |
|---|---|---|---|
| Admin sidebar | Expanded | Collapsed | Drawer/bottom nav |
| Article editor | 2 columns | Main + collapsible side | Single column sections |
| Directory results | 3–4 cards | 2 cards | 1 card |
| Listing detail | Gallery + info split | Stacked partial | Fully stacked |
| Tables | Full columns | Hide secondary columns | Card/list transform |

## 9. Accessibility

- Target WCAG 2.2 AA.
- Semantic headings, labels, landmarks, and table headers.
- Keyboard-complete admin actions.
- Color is never the only status indicator.
- Minimum touch target 44px.
- Alt text and captions supported.
- Respect `prefers-reduced-motion`.
- RTL layout tested for Arabic and other RTL locales.

## 10. Content and SEO UX

- Show translated and default-locale content side by side only where it improves workflow; otherwise use locale tabs.
- Display fallback warning when a visitor sees English content for a missing locale.
- Preview URL always includes locale.
- SEO panel loads defaults from templates but allows per-content override.
- Generated SEO copy is editable and visually marked as AI-assisted until reviewed.

## 11. Design Tokens

Define tokens rather than hardcoding component-specific values:

```css
--color-brand
--color-surface
--color-text
--color-muted
--color-border
--color-success
--color-warning
--color-danger
--radius-sm
--radius-md
--radius-lg
--shadow-card
--space-1 ... --space-8
--font-display
--font-body
```

Use the existing template tokens where available; do not create a second styling system without an audit.

## 12. Empty, Error, and Edge States

- No articles: show editorial setup CTA in admin; hide empty section or show configured fallback publicly.
- No listings: show category/location exploration instead of a blank grid.
- Missing translation: fallback to `en` and label the fallback.
- AI failure: preserve partial outputs and offer retry from failed locale/page only.
- Duplicate slug: suggest a safe slug but let admin override if available.
- Unauthorized action: show permission explanation, not a generic error.

## 13. Acceptance Checklist

- Public English pages render without locale setup changes.
- Language switcher changes route and content correctly.
- Article editor supports draft, preview, review, publish, revision, and SEO fields.
- Listing editor supports structured directory data and moderation.
- AI outputs are saved as drafts and are traceable to provider/model/prompt.
- Mobile and keyboard flows are usable.
- Metadata and structured data can be inspected in preview.
