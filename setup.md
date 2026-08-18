# Setup — Directory CMS (Supabase)

Dokumen ini menjelaskan cara menyiapkan environment development dan production untuk Directory CMS berbasis Next.js Contrails dengan database Supabase.

## 1. Prerequisites

- Node.js 20+ (LTS) dan pnpm/npm.
- Git.
- Akun Supabase (free tier cukup untuk development).
- Akun AI provider (Gemini, DeepSeek, MiMo, atau OpenAI).
- Akun object storage (Supabase Storage disarankan).
- Editor kode (VS Code + ESLint/Prettier opsional).

## 2. Clone dan Install

```bash
git clone <repo-url>
cd <repo-folder>
pnpm install
# atau
npm install
```

Pastikan template `nextjs-contrails` sudah terinstall dan berjalan. Jika belum, inisialisasi project Next.js dengan App Router terlebih dahulu, lalu tambahkan struktur folder sesuai `Arsitektur.md`.

## 3. Setup Supabase Project

### 3.1 Buat Project

1. Login ke https://supabase.com.
2. Buat project baru.
3. Simpan:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (hanya untuk server).

### 3.2 Aktifkan Auth (Opsional untuk MVP)

Jika menggunakan Supabase Auth:

- Aktifkan Email/Password provider.
- Tambahkan site URL dan redirect URLs untuk development dan production.
- Nonaktifkan signup publik jika hanya admin internal.

### 3.3 Buat Storage Bucket

1. Buka Storage di dashboard Supabase.
2. Buat bucket, misalnya `media`.
3. Set policy:
   - Authenticated users dapat upload.
   - Public read untuk file yang ingin ditampilkan.
4. Simpan nama bucket untuk environment variable.

## 4. Database Schema

Buat file SQL migration, misalnya `supabase/migrations/001_initial_schema.sql`, lalu jalankan di SQL Editor Supabase.

```sql
-- Enable UUID
create extension if not exists "uuid-ossp";

-- Users & Roles
create table roles (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  description text,
  created_at timestamptz not null default now()
);

create table users (
  id uuid primary key default uuid_generate_v4(),
  supabase_user_id uuid unique references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table user_roles (
  user_id uuid references users(id) on delete cascade,
  role_id uuid references roles(id) on delete cascade,
  primary key (user_id, role_id)
);

-- Locales
create table locales (
  code text primary key,
  name text not null,
  native_name text not null,
  direction text not null default 'ltr' check (direction in ('ltr','rtl')),
  enabled boolean not null default false,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- Site settings
create table site_settings (
  key text primary key,
  value text not null,
  locale text references locales(code),
  type text not null default 'string',
  updated_by uuid references users(id),
  updated_at timestamptz not null default now()
);

-- Content items
create type content_status as enum (
  'draft','in_review','approved','scheduled','published','archived'
);

create table content_items (
  id uuid primary key default uuid_generate_v4(),
  type text not null, -- 'article','page'
  status content_status not null default 'draft',
  author_id uuid references users(id),
  published_at timestamptz,
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table content_translations (
  id uuid primary key default uuid_generate_v4(),
  content_id uuid not null references content_items(id) on delete cascade,
  locale text not null references locales(code),
  title text not null,
  slug text not null,
  excerpt text,
  body text,
  status content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_id, locale, slug)
);

create table content_revisions (
  id uuid primary key default uuid_generate_v4(),
  translation_id uuid not null references content_translations(id) on delete cascade,
  version int not null,
  snapshot jsonb not null,
  created_by uuid references users(id),
  change_note text,
  created_at timestamptz not null default now(),
  unique (translation_id, version)
);

-- Categories & Tags
create table categories (
  id uuid primary key default uuid_generate_v4(),
  type text not null, -- 'article','listing'
  parent_id uuid references categories(id),
  created_at timestamptz not null default now()
);

create table category_translations (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid not null references categories(id) on delete cascade,
  locale text not null references locales(code),
  name text not null,
  slug text not null,
  description text,
  unique (category_id, locale, slug)
);

create table tags (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now()
);

create table tag_translations (
  id uuid primary key default uuid_generate_v4(),
  tag_id uuid not null references tags(id) on delete cascade,
  locale text not null references locales(code),
  name text not null,
  slug text not null,
  unique (tag_id, locale, slug)
);

create table content_taxonomies (
  content_id uuid references content_items(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  tag_id uuid references tags(id) on delete cascade,
  primary key (content_id, category_id, tag_id)
);

-- SEO metadata
create table seo_metadata (
  id uuid primary key default uuid_generate_v4(),
  entity_type text not null, -- 'content','listing','category','site'
  entity_id uuid not null,
  locale text not null references locales(code),
  title text,
  description text,
  canonical text,
  robots text,
  og_image text,
  schema_json jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entity_type, entity_id, locale)
);

-- Listings
create type listing_status as enum (
  'draft','pending_review','approved','published','suspended','archived'
);

create table listings (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null,
  status listing_status not null default 'draft',
  owner_id uuid references users(id),
  address text,
  city text,
  region text,
  country text,
  latitude numeric,
  longitude numeric,
  website text,
  phone text,
  email text,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (slug)
);

create table listing_translations (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  locale text not null references locales(code),
  name text not null,
  short_description text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, locale)
);

create table listing_categories (
  listing_id uuid references listings(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  primary key (listing_id, category_id)
);

create table listing_attributes (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  key text not null,
  value text not null,
  created_at timestamptz not null default now()
);

create table listing_hours (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  open_time time,
  close_time time,
  is_closed boolean not null default false,
  created_at timestamptz not null default now()
);

create table listing_media (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  media_id uuid not null,
  sort_order int not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- Media assets
create table media_assets (
  id uuid primary key default uuid_generate_v4(),
  storage_key text unique not null,
  url text not null,
  alt_text text,
  width int,
  height int,
  mime_type text not null,
  size_bytes int,
  uploaded_by uuid references users(id),
  created_at timestamptz not null default now()
);

-- AI generation
create table ai_provider_configs (
  id uuid primary key default uuid_generate_v4(),
  provider text unique not null, -- 'gemini','deepseek','mimo','openai','custom'
  is_active boolean not null default false,
  base_url text,
  model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create type ai_job_status as enum (
  'queued','running','completed','partial','failed'
);

create table ai_generation_jobs (
  id uuid primary key default uuid_generate_v4(),
  created_by uuid references users(id),
  target_type text not null, -- 'page','article','listing','seo'
  target_id uuid,
  brief jsonb not null,
  locales text[] not null,
  provider text not null,
  model text,
  status ai_job_status not null default 'queued',
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table ai_generation_outputs (
  id uuid primary key default uuid_generate_v4(),
  job_id uuid not null references ai_generation_jobs(id) on delete cascade,
  locale text not null references locales(code),
  page_slug text, -- for page target
  output jsonb not null,
  status content_status not null default 'draft',
  token_usage int,
  created_at timestamptz not null default now()
);

-- Redirects
create table redirects (
  id uuid primary key default uuid_generate_v4(),
  source_path text not null unique,
  destination_path text not null,
  status_code int not null default 301,
  notes text,
  created_at timestamptz not null default now()
);

-- Audit logs
create table audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid references users(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- Indexes (contoh penting)
create index idx_content_translations_slug on content_translations(content_id, locale, slug);
create index idx_listings_status on listings(status);
create index idx_listings_location on listings(city, country);
create index idx_seo_entity on seo_metadata(entity_type, entity_id, locale);
create index idx_ai_jobs_status on ai_generation_jobs(status);
```

Jalankan SQL di atas di dashboard Supabase atau via CLI.

## 5. Environment Variables

Buat file `.env.local` (development) dan `.env.production` (production).

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Storage
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=media

# AI Provider (pilih salah satu atau beberapa)
AI_PROVIDER=gemini
GEMINI_API_KEY=AIzaSy...xxx

# Alternatif:
# AI_PROVIDER=deepseek
# DEEPSEEK_API_KEY=sk-xxx

# AI_PROVIDER=mimo
# MIMO_API_KEY=sk-xxx
# MIMO_BASE_URL=https://api.siliconflow.cn/v1

# AI_PROVIDER=openai
# OPENAI_API_KEY=sk-xxx

# AI behavior
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=4096

# App
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NODE_ENV=development
```

Jangan commit `.env.*` ke Git.

## 6. Inisialisasi Data Awal

### 6.1 Default Locale

```sql
insert into locales (code, name, native_name, direction, enabled, is_default)
values
  ('en', 'English', 'English', 'ltr', true, true);
```

Tambahkan locale lain sesuai kebutuhan, misalnya:

```sql
insert into locales (code, name, native_name, direction, enabled, is_default)
values
  ('id', 'Indonesian', 'Bahasa Indonesia', 'ltr', false, false);
```

### 6.2 Roles

```sql
insert into roles (name, description) values
  ('owner', 'Full access'),
  ('admin', 'Admin access'),
  ('editor', 'Content editor'),
  ('reviewer', 'Content reviewer'),
  ('listing_manager', 'Listing manager');
```

### 6.3 Site Settings

```sql
insert into site_settings (key, value, type) values
  ('site_name', 'Directory CMS', 'string'),
  ('default_locale', 'en', 'string'),
  ('ai_provider', 'gemini', 'string');
```

## 7. Install Dependencies

```bash
pnpm add @supabase/supabase-js @supabase/ssr
pnpm add zod
pnpm add date-fns
# UI library sesuai template (Tailwind, shadcn, dll)
```

## 8. Konfigurasi Supabase Client

Buat `src/lib/supabase/server.ts` dan `src/lib/supabase/client.ts` untuk server dan client client.

Contoh server:

```ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { Database } from '@/types/database';

export function createSupabaseServer() {
  const cookieStore = cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          cookieStore.set(name, value, options);
        },
        remove(name, options) {
          cookieStore.set(name, '', options);
        },
      },
    }
  );
}
```

Gunakan client ini di server components, route handlers, dan server actions.

## 9. Row Level Security (RLS)

Untuk MVP, Anda dapat:

- Menggunakan RLS untuk membatasi akses publik ke tabel `content_translations`, `listings`, `categories`, dll hanya untuk status `published`.
- Mengandalkan authorization server-side untuk admin actions dengan service role key.

Contoh policy sederhana untuk konten publik:

```sql
alter table content_translations enable row level security;

create policy "Public published content"
on content_translations
for select
using (
  exists (
    select 1 from content_items ci
    where ci.id = content_translations.content_id
      and ci.status = 'published'
  )
);
```

Sesuaikan policy untuk listings, categories, dan media sesuai kebutuhan.

## 10. Menjalankan Development Server

```bash
pnpm dev
```

Buka http://localhost:3000 dan http://localhost:3000/admin (setelah admin diimplementasikan).

## 11. Checklist Setup

- [ ] Supabase project dibuat dan keys disimpan.
- [ ] Database schema dijalankan.
- [ ] Locale dan roles diinisialisasi.
- [ ] `.env.local` terisi dengan benar.
- [ ] Supabase client terkonfigurasi.
- [ ] Development server berjalan tanpa error.
- [ ] AI provider terkonfigurasi dan dapat dipanggil dari server.
- [ ] Storage bucket siap untuk media.

## 12. Troubleshooting

- **Connection error ke Supabase**  
  Periksa `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Pastikan tidak ada typo dan project tidak dalam status paused.

- **RLS memblokir query admin**  
  Pastikan admin menggunakan service role key atau policy yang sesuai. Jangan mengandalkan RLS sebagai satu-satunya authorization.

- **AI generation gagal**  
  Periksa API key, provider, dan rate limit. Pastikan provider dikonfigurasi di `ai_provider_configs` dan environment variable.

- **Locale tidak muncul di public**  
  Pastikan `enabled = true` dan ada konten published untuk locale tersebut.

- **Slug duplikat**  
  Gunakan unique constraint `(content_id, locale, slug)` dan validasi slug di aplikasi sebelum insert/update.