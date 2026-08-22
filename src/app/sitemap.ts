import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { getCachedSitemapData } from "@/lib/cache";

export const revalidate = 3600; // revalidate every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { locales, listings, translations, categories } = await getCachedSitemapData();
  const enabled = locales.map((l) => l.code);
  if (enabled.length === 0) return [];

  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  // 1. Static routes
  for (const code of enabled) {
    entries.push(
      { url: `${base}/${code}`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
      { url: `${base}/${code}/directory`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
      { url: `${base}/${code}/articles`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
      { url: `${base}/${code}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
      { url: `${base}/${code}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
      { url: `${base}/${code}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
      { url: `${base}/${code}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
      { url: `${base}/${code}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    );
  }

  // 2. Listings
  const listingTranslations = translations.filter((t) =>
    listings.some((l) => l.id === t.contentItemId),
  );
  const listingLocaleMap = new Map<string, Set<string>>();
  for (const lt of listingTranslations) {
    if (!listingLocaleMap.has(lt.contentItemId)) listingLocaleMap.set(lt.contentItemId, new Set());
    listingLocaleMap.get(lt.contentItemId)!.add(lt.locale);
  }

  for (const listing of listings) {
    for (const code of enabled) {
      const alternates: Record<string, string> = {};
      for (const alt of enabled) {
        if (alt !== code) alternates[alt] = `${base}/${alt}/directory/${listing.slug}`;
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

  // 3. Articles
  const articleTranslations = translations.filter(
    (t) => t.contentItem?.type === "article" && t.contentItem?.status === "published",
  );
  const articleGroups = new Map<string, typeof articleTranslations>();
  for (const a of articleTranslations) {
    if (!articleGroups.has(a.contentItemId)) articleGroups.set(a.contentItemId, []);
    articleGroups.get(a.contentItemId)!.push(a);
  }
  for (const [, trs] of articleGroups) {
    for (const tr of trs) {
      const alternates: Record<string, string> = {};
      for (const other of trs) {
        if (other.locale !== tr.locale) alternates[other.locale] = `${base}/${other.locale}/articles/${other.slug}`;
      }
      entries.push({
        url: `${base}/${tr.locale}/articles/${tr.slug}`,
        lastModified: tr.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages: alternates },
      });
    }
  }

  // 4. Categories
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
