import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

/**
 * Cached data fetchers — these wrap Prisma queries with Next.js unstable_cache
 * to avoid hitting the database on every request for data that changes rarely.
 *
 * Cache tags allow targeted invalidation when data is updated.
 */

/** Enabled locales (changes rarely — only in admin settings). */
export const getCachedLocales = unstable_cache(
  async () =>
    prisma.locale.findMany({
      where: { enabled: true },
      orderBy: { code: "asc" },
    }),
  ["locales:enabled"],
  { tags: ["locales"], revalidate: 3600 },
);

/** All site settings merged (global + locale-specific). */
export const getCachedSettings = unstable_cache(
  async (locale?: string) => {
    const rows = await prisma.siteSetting.findMany({
      where: locale ? { OR: [{ locale: "" }, { locale }] } : { locale: "" },
    });
    const map: Record<string, string> = {};
    for (const row of [...rows].sort((a) => (a.locale === "" ? -1 : 1))) {
      map[row.key] = row.value;
    }
    return map;
  },
  ["settings"],
  { tags: ["settings"], revalidate: 600 },
);

/** Default locale code. */
export const getCachedDefaultLocale = unstable_cache(
  async () => {
    const loc = await prisma.locale.findFirst({ where: { isDefault: true } });
    return loc?.code ?? "en";
  },
  ["defaultLocale"],
  { tags: ["locales"], revalidate: 3600 },
);

/** Listing categories with translations for a locale. */
export const getCachedCategories = unstable_cache(
  async (locale: string, def: string) => {
    const cats = await prisma.category.findMany({
      where: { type: "listing" },
      include: {
        translations: { where: { locale: { in: [locale, def] } } },
      },
    });
    return cats.map((cat) => {
      const tr =
        cat.translations.find((t) => t.locale === locale) ??
        cat.translations.find((t) => t.locale === def);
      return tr
        ? { id: cat.id, slug: tr.slug, name: tr.name, locale: tr.locale, fallback: tr.locale !== locale }
        : null;
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  },
  ["categories:listing"],
  { tags: ["categories"], revalidate: 600 },
);

/** Count published listings per category slug. */
export const getCachedCategoryCounts = unstable_cache(
  async (categorySlugs: string[]) => {
    const results: Record<string, number> = {};
    for (const slug of categorySlugs) {
      results[slug] = await prisma.listing.count({
        where: {
          status: "published",
          categories: {
            some: {
              category: {
                translations: { some: { slug } },
              },
            },
          },
        },
      });
    }
    return results;
  },
  ["categoryCounts"],
  { tags: ["listings", "categories"], revalidate: 300 },
);

/** Featured listings for homepage. */
export const getCachedFeaturedListings = unstable_cache(
  async (locale: string, def: string, limit: number = 6) => {
    const rows = await prisma.listing.findMany({
      where: { status: "published", featured: true },
      include: {
        translations: { where: { locale: { in: [locale, def] } } },
        categories: {
          include: {
            category: { include: { translations: { where: { locale: { in: [locale, def] } } } } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
    });
    if (rows.length === 0) {
      return prisma.listing.findMany({
        where: { status: "published" },
        include: {
          translations: { where: { locale: { in: [locale, def] } } },
          categories: {
            include: {
              category: { include: { translations: { where: { locale: { in: [locale, def] } } } } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      });
    }
    return rows;
  },
  ["featuredListings"],
  { tags: ["listings"], revalidate: 300 },
);

/** Latest published articles for homepage. */
export const getCachedLatestArticles = unstable_cache(
  async (locale: string, def: string, limit: number = 3) => {
    return prisma.contentItem.findMany({
      where: {
        type: "article",
        status: "published",
        translations: { some: { status: "published", locale: { in: [locale, def] } } },
      },
      include: {
        translations: { where: { status: "published", locale: { in: [locale, def] } } },
        categories: {
          include: {
            category: { include: { translations: { where: { locale: { in: [locale, def] } } } } },
          },
        },
      },
      orderBy: { publishedAt: "desc" },
      take: limit,
    });
  },
  ["latestArticles"],
  { tags: ["articles"], revalidate: 300 },
);

/** Sitemap data — all published content for sitemap generation. */
export const getCachedSitemapData = unstable_cache(
  async () => {
    const [locales, listings, translations, categories] = await Promise.all([
      prisma.locale.findMany({ where: { enabled: true }, select: { code: true } }),
      prisma.listing.findMany({
        where: { status: "published" },
        select: { id: true, slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.contentTranslation.findMany({
        where: { status: "published" },
        select: {
          contentItemId: true,
          locale: true,
          slug: true,
          updatedAt: true,
          contentItem: { select: { type: true, status: true, publishedAt: true } },
        },
      }),
      prisma.category.findMany({
        where: { listings: { some: { listing: { status: "published" } } } },
        include: { translations: { select: { locale: true, slug: true } } },
      }),
    ]);
    return { locales, listings, translations, categories };
  },
  ["sitemapData"],
  { tags: ["listings", "articles", "categories", "locales"], revalidate: 3600 },
);
