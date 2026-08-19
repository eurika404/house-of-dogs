import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Generates a clean, organized sitemap for Google Search Console.
 * Order: static pages → listings → articles → pages → categories.
 * Each listing/article/page includes hreflang alternates for all enabled locales.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const locales = await prisma.locale.findMany({ where: { enabled: true } });
  const enabled = locales.map((l) => l.code);
  if (enabled.length === 0) return [];

  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  // ─── 1. Static routes (per locale) ─────────────────────────────────────
  for (const code of enabled) {
    entries.push(
      {
        url: `${base}/${code}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 1.0,
      },
      {
        url: `${base}/${code}/directory`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${base}/${code}/articles`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      },
      {
        url: `${base}/${code}/about`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.5,
      },
      {
        url: `${base}/${code}/contact`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.4,
      },
      {
        url: `${base}/${code}/privacy`,
        lastModified: now,
        changeFrequency: "yearly",
        priority: 0.3,
      },
      {
        url: `${base}/${code}/terms`,
        lastModified: now,
        changeFrequency: "yearly",
        priority: 0.3,
      },
      {
        url: `${base}/${code}/disclaimer`,
        lastModified: now,
        changeFrequency: "yearly",
        priority: 0.3,
      },
    );
  }

  // ─── 2. Directory listings (per locale, with hreflang) ─────────────────
  const listings = await prisma.listing.findMany({
    where: { status: "published" },
    select: { id: true, slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });

  // Pre-fetch all listing translations for hreflang
  const listingTranslations = await prisma.listingTranslation.findMany({
    where: { listingId: { in: listings.map((l) => l.id) }, locale: { in: enabled } },
    select: { listingId: true, locale: true },
  });
  const listingLocaleMap = new Map<string, Set<string>>();
  for (const lt of listingTranslations) {
    if (!listingLocaleMap.has(lt.listingId)) listingLocaleMap.set(lt.listingId, new Set());
    listingLocaleMap.get(lt.listingId)!.add(lt.locale);
  }

  for (const listing of listings) {
    const availableLocales = listingLocaleMap.get(listing.id) ?? new Set(enabled);
    for (const code of enabled) {
      // Only include if the locale is available or use default as fallback
      if (!availableLocales.has(code) && !availableLocales.has(enabled[0])) continue;

      const alternates: Record<string, string> = {};
      for (const alt of enabled) {
        if (alt !== code) {
          alternates[alt] = `${base}/${alt}/directory/${listing.slug}`;
        }
      }
      alternates["x-default"] = `${base}/${enabled[0]}/directory/${listing.slug}`;

      entries.push({
        url: `${base}/${code}/directory/${listing.slug}`,
        lastModified: listing.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: { languages: alternates },
      });
    }
  }

  // ─── 3. Articles (per locale, with hreflang) ───────────────────────────
  const articles = await prisma.contentTranslation.findMany({
    where: {
      status: "published",
      locale: { in: enabled },
      contentItem: { type: "article", status: "published" },
    },
    select: { contentItemId: true, locale: true, slug: true, updatedAt: true },
  });

  // Group by contentItemId for hreflang
  const articleGroups = new Map<string, typeof articles>();
  for (const a of articles) {
    if (!articleGroups.has(a.contentItemId)) articleGroups.set(a.contentItemId, []);
    articleGroups.get(a.contentItemId)!.push(a);
  }

  for (const [, translations] of articleGroups) {
    for (const tr of translations) {
      const alternates: Record<string, string> = {};
      for (const other of translations) {
        if (other.locale !== tr.locale) {
          alternates[other.locale] = `${base}/${other.locale}/articles/${other.slug}`;
        }
      }
      alternates["x-default"] = `${base}/${enabled[0]}/articles/${tr.slug}`;

      entries.push({
        url: `${base}/${tr.locale}/articles/${tr.slug}`,
        lastModified: tr.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages: alternates },
      });
    }
  }

  // ─── 4. CMS pages (per locale, with hreflang) ─────────────────────────
  const pages = await prisma.contentTranslation.findMany({
    where: {
      status: "published",
      locale: { in: enabled },
      contentItem: { type: "page", status: "published" },
    },
    select: { contentItemId: true, locale: true, slug: true, updatedAt: true },
  });

  const pageGroups = new Map<string, typeof pages>();
  for (const p of pages) {
    if (!pageGroups.has(p.contentItemId)) pageGroups.set(p.contentItemId, []);
    pageGroups.get(p.contentItemId)!.push(p);
  }

  for (const [, translations] of pageGroups) {
    for (const tr of translations) {
      const alternates: Record<string, string> = {};
      for (const other of translations) {
        if (other.locale !== tr.locale) {
          alternates[other.locale] = `${base}/${other.locale}/${other.slug}`;
        }
      }
      alternates["x-default"] = `${base}/${enabled[0]}/${tr.slug}`;

      entries.push({
        url: `${base}/${tr.locale}/${tr.slug}`,
        lastModified: tr.updatedAt,
        changeFrequency: "yearly",
        priority: 0.5,
        alternates: { languages: alternates },
      });
    }
  }

  // ─── 5. Categories (per locale) ────────────────────────────────────────
  const categories = await prisma.category.findMany({
    where: { listings: { some: { listing: { status: "published" } } } },
    include: { translations: { where: { locale: { in: enabled } } } },
  });

  for (const cat of categories) {
    for (const tr of cat.translations) {
      entries.push({
        url: `${base}/${tr.locale}/categories/${tr.slug}`,
        lastModified: cat.createdAt,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
