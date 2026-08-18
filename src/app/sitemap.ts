import type { MetadataRoute } from "next";
import { prisma, withRetry } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const locales = await withRetry(() => prisma.locale.findMany({ where: { enabled: true } }));
  const enabled = locales.map((l) => l.code);
  if (enabled.length === 0) return [];

  const entries: MetadataRoute.Sitemap = [];

  const now = new Date();

  // Static routes per enabled locale
  for (const code of enabled) {
    entries.push(
      { url: `${base}/${code}`, lastModified: now, changeFrequency: "daily", priority: 1 },
      { url: `${base}/${code}/directory`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
      { url: `${base}/${code}/articles`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    );
  }

  // Published content translations (articles + pages) per locale
  const translations = await withRetry(() =>
    prisma.contentTranslation.findMany({
      where: { status: "published", locale: { in: enabled } },
      include: { contentItem: true },
    }),
  );
  for (const tr of translations) {
    const item = tr.contentItem;
    const visible =
      item.status === "published" ||
      (item.status === "scheduled" && item.publishedAt && item.publishedAt <= now);
    if (!visible) continue;

    const isArticle = item.type === "article";
    const path = isArticle
      ? `/${tr.locale}/articles/${tr.slug}`
      : `/${tr.locale}/${tr.slug}`;

    // hreflang alternates: same entity, other published locale translations
    const alternates: Record<string, string> = {};
    for (const other of translations) {
      if (other.contentItemId === item.id && other.locale !== tr.locale) {
        alternates[other.locale] = isArticle
          ? `${base}/${other.locale}/articles/${other.slug}`
          : `${base}/${other.locale}/${other.slug}`;
      }
    }

    entries.push({
      url: `${base}${path}`,
      lastModified: tr.updatedAt,
      changeFrequency: isArticle ? "monthly" : "yearly",
      priority: isArticle ? 0.7 : 0.5,
      alternates: { languages: alternates },
    });
  }

  // Published listings — per locale with hreflang alternates
  const listings = await withRetry(() =>
    prisma.listing.findMany({
      where: { status: "published" },
      select: { slug: true, updatedAt: true },
    }),
  );
  for (const listing of listings) {
    for (const code of enabled) {
      const alternates: Record<string, string> = {};
      for (const other of enabled) {
        if (other !== code) {
          alternates[other] = `${base}/${other}/directory/${listing.slug}`;
        }
      }
      entries.push({
        url: `${base}/${code}/directory/${listing.slug}`,
        lastModified: listing.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: { languages: alternates },
      });
    }
  }

  // Published categories — per locale via translations
  const categories = await withRetry(() =>
    prisma.category.findMany({
      where: { listings: { some: { listing: { status: "published" } } } },
      include: { translations: { where: { locale: { in: enabled } } } },
    }),
  );
  for (const cat of categories) {
    for (const tr of cat.translations) {
      const alternates: Record<string, string> = {};
      for (const other of cat.translations) {
        if (other.locale !== tr.locale) {
          alternates[other.locale] = `${base}/${other.locale}/categories/${other.slug}`;
        }
      }
      entries.push({
        url: `${base}/${tr.locale}/categories/${tr.slug}`,
        lastModified: cat.createdAt,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: { languages: alternates },
      });
    }
  }

  return entries;
}
