import "server-only";
import { prisma } from "@/lib/db";
import { getDefaultLocale } from "@/lib/content";

export type ListingView = {
  id: string;
  slug: string;
  status: string;
  name: string; // translated name (fallback to default locale)
  shortDescription: string | null;
  city: string | null;
  region: string | null;
  country: string;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  verified: boolean;
  featured: boolean;
  coverImage: string | null;
  latitude: number | null;
  longitude: number | null;
  categorySlugs: { slug: string; name: string }[];
  fallback: boolean;
  updatedAt: Date;
};

type ListingWithRelations = {
  id: string;
  slug: string;
  status: string;
  name: string;
  city: string | null;
  region: string | null;
  country: string;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  verified: boolean;
  featured: boolean;
  coverImage: string | null;
  latitude: number | null;
  longitude: number | null;
  updatedAt: Date;
  translations: {
    locale: string;
    name: string;
    shortDescription: string | null;
  }[];
  categories: {
    category: {
      translations: { locale: string; slug: string; name: string }[];
    };
  }[];
};

function toView(
  listing: ListingWithRelations,
  locale: string,
  def: string,
): ListingView {
  const tr =
    listing.translations.find((t) => t.locale === locale) ??
    listing.translations.find((t) => t.locale === def);
  return {
    id: listing.id,
    slug: listing.slug,
    status: listing.status,
    name: tr?.name ?? listing.name,
    shortDescription: tr?.shortDescription ?? null,
    city: listing.city,
    region: listing.region,
    country: listing.country,
    website: listing.website,
    phone: listing.phone,
    email: listing.email,
    address: listing.address,
    verified: listing.verified,
    featured: listing.featured,
    coverImage: listing.coverImage,
    latitude: listing.latitude,
    longitude: listing.longitude,
    categorySlugs: listing.categories
      .map((c) => {
        const ct =
          c.category.translations.find((t) => t.locale === locale) ??
          c.category.translations.find((t) => t.locale === def);
        return ct ? { slug: ct.slug, name: ct.name } : null;
      })
      .filter((x): x is { slug: string; name: string } => x !== null),
    fallback: !listing.translations.some((t) => t.locale === locale),
    updatedAt: listing.updatedAt,
  };
}

const INCLUDE = {
  translations: true,
  categories: {
    include: { category: { include: { translations: true } } },
  },
} as const;

export async function listListings(
  locale: string,
  opts: {
    q?: string;
    city?: string;
    region?: string;
    categorySlug?: string;
    verified?: boolean;
    featured?: boolean;
    sort?: "relevance" | "newest" | "az";
    page?: number;
    perPage?: number;
  } = {},
): Promise<{ items: ListingView[]; total: number; pages: number }> {
  const def = await getDefaultLocale();
  const page = Math.max(1, opts.page ?? 1);
  const perPage = opts.perPage ?? 12;

  const where = {
    status: "published" as const,
    ...(opts.city ? { city: opts.city } : {}),
    ...(opts.region ? { region: opts.region } : {}),
    ...(opts.verified ? { verified: true } : {}),
    ...(opts.featured ? { featured: true } : {}),
    ...(opts.categorySlug
      ? {
          categories: {
            some: {
              category: {
                translations: {
                  some: { slug: opts.categorySlug, locale: { in: [locale, def] } },
                },
              },
            },
          },
        }
      : {}),
    ...(opts.q
      ? {
          OR: [
            { name: { contains: opts.q } },
            { city: { contains: opts.q } },
            { region: { contains: opts.q } },
            {
              translations: {
                some: {
                  locale: { in: [locale, def] },
                  OR: [
                    { name: { contains: opts.q } },
                    { shortDescription: { contains: opts.q } },
                    { description: { contains: opts.q } },
                  ],
                },
              },
            },
          ],
        }
      : {}),
  };

  const orderBy =
    opts.sort === "newest"
      ? [{ createdAt: "desc" as const }]
      : opts.sort === "az"
        ? [{ name: "asc" as const }]
        : [{ featured: "desc" as const }, { createdAt: "desc" as const }];

  const [rows, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: INCLUDE,
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.listing.count({ where }),
  ]);

  return {
    items: rows.map((r) => toView(r, locale, def)),
    total,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getListingBySlug(
  locale: string,
  slug: string,
): Promise<(ListingView & { description: string | null; descriptionLocale: string }) | null> {
  const def = await getDefaultLocale();
  const listing = await prisma.listing.findUnique({
    where: { slug },
    include: {
      ...INCLUDE,
      hours: { orderBy: { dayOfWeek: "asc" } },
      attributes: true,
    },
  });
  if (!listing || listing.status !== "published") return null;

  const tr =
    listing.translations.find((t) => t.locale === locale) ??
    listing.translations.find((t) => t.locale === def);
  const base = toView(listing, locale, def);
  return {
    ...base,
    description: tr?.description ?? null,
    descriptionLocale: tr?.locale ?? def,
  };
}

export async function getListingHours(listingId: string) {
  return prisma.listingHour.findMany({
    where: { listingId },
    orderBy: { dayOfWeek: "asc" },
  });
}

export async function getListingAttributes(listingId: string) {
  return prisma.listingAttribute.findMany({ where: { listingId } });
}

export async function relatedListings(
  listingId: string,
  locale: string,
  limit = 3,
): Promise<ListingView[]> {
  const def = await getDefaultLocale();
  const current = await prisma.listing.findUnique({
    where: { id: listingId },
    include: { categories: { select: { categoryId: true } } },
  });
  if (!current) return [];
  const categoryIds = current.categories.map((c) => c.categoryId);

  const rows = await prisma.listing.findMany({
    where: {
      status: "published",
      id: { not: listingId },
      OR: [
        { city: current.city ?? undefined },
        {
          categories: {
            some: { categoryId: { in: categoryIds.length ? categoryIds : ["-"] } },
          },
        },
      ],
    },
    include: INCLUDE,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
  return rows.map((r) => toView(r, locale, def));
}

export async function distinctLocations(): Promise<{
  cities: string[];
  regions: string[];
}> {
  const listings = await prisma.listing.findMany({
    where: { status: "published" },
    select: { city: true, region: true },
  });
  const cities = new Set<string>();
  const regions = new Set<string>();
  for (const l of listings) {
    if (l.city) cities.add(l.city);
    if (l.region) regions.add(l.region);
  }
  return {
    cities: [...cities].sort((a, b) => a.localeCompare(b, "de")),
    regions: [...regions].sort((a, b) => a.localeCompare(b, "de")),
  };
}
