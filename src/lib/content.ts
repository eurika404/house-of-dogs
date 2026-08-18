import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export type LocaleRow = {
  code: string;
  name: string;
  nativeName: string;
  direction: string;
  isDefault: boolean;
};

const getCachedEnabledLocales = unstable_cache(
  async () =>
    prisma.locale.findMany({
      where: { enabled: true },
      orderBy: { code: "asc" },
    }),
  ["enabled-locales"],
  { revalidate: 60, tags: ["locales"] },
);

export async function getEnabledLocales(): Promise<LocaleRow[]> {
  return getCachedEnabledLocales();
}

export async function resolveLocale(code: string): Promise<LocaleRow | null> {
  const locale = await prisma.locale.findUnique({ where: { code } });
  if (!locale || !locale.enabled) return null;
  return locale;
}

/** Flip due scheduled items to published (lazy scheduler). */
export async function promoteDueScheduled(): Promise<void> {
  await prisma.contentItem.updateMany({
    where: { status: "scheduled", publishedAt: { lte: new Date() } },
    data: { status: "published" },
  });
}

/** Visibility filter: published now, or scheduled with a reached publish time. */
export function visibleItemWhere() {
  const now = new Date();
  return {
    OR: [
      { status: "published" },
      { status: "scheduled", publishedAt: { lte: now } },
    ],
  };
}

export type TranslatedContent = {
  item: {
    id: string;
    type: string;
    status: string;
    featuredImage: string | null;
    publishedAt: Date | null;
    updatedAt: Date;
  };
  translation: {
    id: string;
    locale: string;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string | null;
  };
  categorySlugs: string[];
  fallback: boolean; // true when we fell back to the default locale
};

function pickTranslation<T extends { locale: string }>(
  translations: T[],
  locale: string,
  defaultLocale: string,
): { translation: T | null; fallback: boolean } {
  const exact = translations.find((t) => t.locale === locale);
  if (exact) return { translation: exact, fallback: false };
  const fallbackT = translations.find((t) => t.locale === defaultLocale);
  return fallbackT
    ? { translation: fallbackT, fallback: true }
    : { translation: null, fallback: false };
}

export async function listArticles(
  locale: string,
  opts: {
    page?: number;
    perPage?: number;
    categorySlug?: string;
    q?: string;
  } = {},
): Promise<{ items: TranslatedContent[]; total: number; pages: number }> {
  const page = Math.max(1, opts.page ?? 1);
  const perPage = opts.perPage ?? 9;
  const def = await getDefaultLocale();

  const items = await prisma.contentItem.findMany({
    where: {
      type: "article",
      ...visibleItemWhere(),
      translations: {
        some: {
          status: "published",
          locale: { in: [locale, def] },
        },
      },
      ...(opts.categorySlug
        ? {
            categories: {
              some: {
                category: {
                  translations: { some: { locale: { in: [locale, def] }, slug: opts.categorySlug } },
                },
              },
            },
          }
        : {}),
    },
    include: {
      translations: {
        where: { status: "published", locale: { in: [locale, def] } },
      },
      categories: {
        include: {
          category: {
            include: { translations: { where: { locale: { in: [locale, def] } } } },
          },
        },
      },
    },
    orderBy: { publishedAt: "desc" },
    skip: (page - 1) * perPage,
    take: perPage,
  });

  const total = await prisma.contentItem.count({
    where: {
      type: "article",
      ...visibleItemWhere(),
      translations: {
        some: { status: "published", locale: { in: [locale, def] } },
      },
    },
  });

  return {
    items: items
      .map((item) => {
        const { translation, fallback } = pickTranslation(
          item.translations,
          locale,
          def,
        );
        if (!translation) return null;
        return {
          item: {
            id: item.id,
            type: item.type,
            status: item.status,
            featuredImage: item.featuredImage,
            publishedAt: item.publishedAt,
            updatedAt: item.updatedAt,
          },
          translation: {
            id: translation.id,
            locale: translation.locale,
            title: translation.title,
            slug: translation.slug,
            excerpt: translation.excerpt,
            body: translation.body,
          },
          categorySlugs: item.categories
            .map((c) => c.category.translations[0]?.slug)
            .filter((s): s is string => Boolean(s)),
          fallback,
        } satisfies TranslatedContent;
      })
      .filter((x): x is TranslatedContent => x !== null),
    total,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getContentBySlug(
  locale: string,
  slug: string,
  type: "article" | "page",
): Promise<TranslatedContent | null> {
  const def = await getDefaultLocale();
  const items = await prisma.contentItem.findMany({
    where: {
      type,
      ...visibleItemWhere(),
      translations: {
        some: { status: "published", slug, locale: { in: [locale, def] } },
      },
    },
    include: {
      translations: {
        where: { status: "published", locale: { in: [locale, def] } },
      },
      categories: {
        include: {
          category: {
            include: { translations: { where: { locale: { in: [locale, def] } } } },
          },
        },
      },
    },
    take: 2,
  });

  // Prefer the record whose translation in the *requested* locale matches the slug
  const exactMatch = items.find((i) =>
    i.translations.some((t) => t.locale === locale && t.slug === slug),
  );
  const item = exactMatch ?? items[0];
  if (!item) return null;

  const { translation, fallback } = pickTranslation(
    item.translations,
    locale,
    def,
  );
  if (!translation) return null;

  return {
    item: {
      id: item.id,
      type: item.type,
      status: item.status,
      featuredImage: item.featuredImage,
      publishedAt: item.publishedAt,
      updatedAt: item.updatedAt,
    },
    translation: {
      id: translation.id,
      locale: translation.locale,
      title: translation.title,
      slug: translation.slug,
      excerpt: translation.excerpt,
      body: translation.body,
    },
    categorySlugs: item.categories
      .map((c) => c.category.translations[0]?.slug)
      .filter((s): s is string => Boolean(s)),
    fallback,
  };
}

export async function getDefaultLocale(): Promise<string> {
  const loc = await prisma.locale.findFirst({ where: { isDefault: true } });
  return loc?.code ?? "en";
}

/** Published (locale, slug) pairs for a content item — for hreflang alternates. */
export async function listPublishedTranslationSlugs(
  itemId: string,
): Promise<{ locale: string; slug: string }[]> {
  return prisma.contentTranslation.findMany({
    where: { contentItemId: itemId, status: "published" },
    select: { locale: true, slug: true },
  });
}

export type CategoryView = {
  id: string;
  type: string;
  slug: string;
  name: string;
  description: string | null;
  locale: string;
  fallback: boolean;
  count?: number;
};

export async function listCategories(
  type: "article" | "listing",
  locale: string,
): Promise<CategoryView[]> {
  const def = await getDefaultLocale();
  const categories = await prisma.category.findMany({
    where: { type },
    include: {
      translations: { where: { locale: { in: [locale, def] } } },
    },
  });
  const views: CategoryView[] = [];
  for (const cat of categories) {
    const { translation, fallback } = pickTranslation(
      cat.translations,
      locale,
      def,
    );
    if (!translation) continue;
    views.push({
      id: cat.id,
      type: cat.type,
      slug: translation.slug,
      name: translation.name,
      description: translation.description,
      locale: translation.locale,
      fallback,
    });
  }
  return views.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCategoryBySlug(
  locale: string,
  slug: string,
): Promise<CategoryView | null> {
  const def = await getDefaultLocale();
  const cat = await prisma.category.findFirst({
    where: {
      type: undefined,
      translations: { some: { slug, locale: { in: [locale, def] } } },
    },
    include: { translations: { where: { locale: { in: [locale, def] } } } },
  });
  if (!cat) return null;
  const exact = cat.translations.find((t) => t.locale === locale && t.slug === slug);
  const translation = exact ?? cat.translations.find((t) => t.slug === slug);
  if (!translation) return null;
  return {
    id: cat.id,
    type: cat.type,
    slug: translation.slug,
    name: translation.name,
    description: translation.description,
    locale: translation.locale,
    fallback: translation.locale !== locale,
  };
}
