import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getCachedSettings, getCachedDefaultLocale, getCachedLocales } from "@/lib/cache";

export function siteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export type SeoData = {
  title?: string | null;
  description?: string | null;
  canonical?: string | null;
  robots?: string | null;
  ogImage?: string | null;
};

/** Merge order: DB seo row > defaults passed in > site defaults. */
export async function getSeo(
  entityType: string,
  entityId: string,
  locale: string,
): Promise<SeoData | null> {
  const row = await prisma.seoMetadata.findUnique({
    where: {
      entityType_entityId_locale: { entityType, entityId, locale },
    },
  });
  if (!row) return null;
  return {
    title: row.title,
    description: row.description,
    canonical: row.canonical,
    robots: row.robots,
    ogImage: row.ogImage,
  };
}

export async function upsertSeo(
  entityType: string,
  entityId: string,
  locale: string,
  data: Partial<SeoData>,
): Promise<void> {
  await prisma.seoMetadata.upsert({
    where: { entityType_entityId_locale: { entityType, entityId, locale } },
    create: { entityType, entityId, locale, ...cleanSeo(data) },
    update: cleanSeo(data),
  });
}

function cleanSeo(data: Partial<SeoData>) {
  return {
    ...(data.title !== undefined ? { title: data.title || null } : {}),
    ...(data.description !== undefined
      ? { description: data.description || null }
      : {}),
    ...(data.canonical !== undefined ? { canonical: data.canonical || null } : {}),
    ...(data.robots !== undefined ? { robots: data.robots || null } : {}),
    ...(data.ogImage !== undefined ? { ogImage: data.ogImage || null } : {}),
  };
}

/**
 * Build Next metadata with canonical + hreflang alternates for every locale
 * that has a live translation of the same path.
 */
export async function buildMetadata(options: {
  locale: string;
  path: string; // e.g. "/en/directory" or "/de/ratgeber/foo"
  title?: string;
  description?: string;
  seo?: SeoData | null;
  noIndex?: boolean;
  type?: "website" | "article";
  ogImage?: string | null;
  publishedTime?: string;
  /** Exact hreflang map (locale -> absolute URL) when per-translation slugs are known. */
  languages?: Record<string, string>;
}): Promise<Metadata> {
  const settings = await getCachedSettings();
  const siteName = settings.site_name ?? "House of Dogs";
  const defaultTitle = options.title
    ? `${options.title} · ${siteName}`
    : `${siteName} — ${settings.tagline ?? "dog day care directory"}`;
  const title = options.seo?.title
    ? `${options.seo.title} · ${siteName}`
    : defaultTitle;
  const description = options.seo?.description ?? options.description ?? "";
  const canonical = options.seo?.canonical || absoluteUrl(options.path);
  const robots = options.noIndex
    ? { index: false, follow: false }
    : parseRobots(options.seo?.robots ?? "index, follow");

  let languages = options.languages;
  if (languages) {
    const def = await getCachedDefaultLocale();
    if (!languages["x-default"] && languages[def]) {
      languages = { ...languages, "x-default": languages[def] };
    }
  }

  return {
    title,
    description: description || undefined,
    alternates: {
      canonical,
      languages: languages ?? (await languageAlternates(options.path)),
    },
    robots,
    openGraph: {
      title,
      description: description || undefined,
      url: canonical,
      siteName,
      type: options.type ?? "website",
      locale: options.locale,
      images: options.ogImage ?? options.seo?.ogImage ?? undefined,
      ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description || undefined,
    },
  };
}

function parseRobots(value: string): { index: boolean; follow: boolean } {
  const v = value.toLowerCase();
  return {
    index: !v.includes("noindex"),
    follow: !v.includes("nofollow"),
  };
}

/**
 * hreflang alternates: same path with the locale prefix swapped for every
 * enabled locale, plus x-default pointing at the default locale version.
 */
export async function languageAlternates(
  path: string,
): Promise<Record<string, string>> {
  const locales = await getCachedLocales();
  const parts = path.split("/");
  const result: Record<string, string> = {};
  for (const loc of locales) {
    parts[1] = loc.code;
    result[loc.code] = absoluteUrl(parts.join("/"));
  }
  const def = locales.find((l) => l.isDefault);
  if (def) {
    parts[1] = def.code;
    result["x-default"] = absoluteUrl(parts.join("/"));
  }
  return result;
}
