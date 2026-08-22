import Link from "next/link";
import type { Metadata } from "next";
import { ArticleCard } from "@/components/public/ArticleCard";
import { ListingCard } from "@/components/public/ListingCard";
import { PawIcon, PinIcon, ShieldIcon } from "@/components/public/PawIcon";
import { JsonLd, organizationJsonLd } from "@/lib/jsonld";
import { resolveLocale } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import {
  getCachedSettings,
  getCachedLocales,
  getCachedCategories,
  getCachedCategoryCounts,
  getCachedFeaturedListings,
  getCachedLatestArticles,
  getCachedDefaultLocale,
} from "@/lib/cache";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const settings = await getCachedSettings(locale);
  return buildMetadata({
    locale,
    path: `/${locale}`,
    title: undefined,
    description: settings.meta_description ?? settings.tagline,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(await resolveLocale(locale))) notFound();

  const def = await getCachedDefaultLocale();
  const t = createTranslator(locale);
  const [settings, locales, categories, categoryCounts, featuredRaw, articlesRaw] =
    await Promise.all([
      getCachedSettings(locale),
      getCachedLocales(),
      getCachedCategories(locale, def),
      getCachedCategoryCounts(
        (await getCachedCategories(locale, def)).map((c) => c.slug),
      ),
      getCachedFeaturedListings(locale, def),
      getCachedLatestArticles(locale, def),
    ]);

  // Filter categories with published listings, sort by count
  const categoriesWithCounts = categories
    .map((c) => ({ ...c, count: categoryCounts[c.slug] ?? 0 }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);

  // Map DB listings to ListingView shape
  const featuredListings = featuredRaw.map((l) => {
    const tr =
      l.translations.find((t) => t.locale === locale) ??
      l.translations.find((t) => t.locale === def);
    return {
      id: l.id,
      slug: l.slug,
      status: l.status,
      name: tr?.name ?? l.name,
      shortDescription: tr?.shortDescription ?? null,
      city: l.city,
      region: l.region,
      country: l.country,
      website: l.website,
      phone: l.phone,
      email: l.email,
      address: l.address,
      verified: l.verified,
      featured: l.featured,
      coverImage: l.coverImage,
      latitude: l.latitude,
      longitude: l.longitude,
      categorySlugs: l.categories.map((c) => {
        const ct = c.category.translations.find((t) => t.locale === locale) ?? c.category.translations.find((t) => t.locale === def);
        return { slug: ct?.slug ?? "", name: ct?.name ?? "" };
      }),
      fallback: !l.translations.some((t) => t.locale === locale),
      updatedAt: l.updatedAt,
    };
  });

  // Map articles
  const articles = articlesRaw.map((item) => {
    const tr =
      item.translations.find((t) => t.locale === locale) ??
      item.translations.find((t) => t.locale === def);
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
        id: tr?.id ?? "",
        locale: tr?.locale ?? locale,
        title: tr?.title ?? "",
        slug: tr?.slug ?? "",
        excerpt: tr?.excerpt ?? null,
        body: tr?.body ?? null,
      },
      categorySlugs: item.categories.map((c) => c.category.translations[0]?.slug ?? "").filter(Boolean),
      fallback: !item.translations.some((t) => t.locale === locale),
    };
  });

  const categoryIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("rescue")) {
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    }
    if (lower.includes("day care") || lower.includes("daycare") || lower.includes("betreuung")) {
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    }
    if (lower.includes("care") || lower.includes("pflege")) {
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      );
    }
    if (lower.includes("sanctuary") || lower.includes("schutzhof")) {
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
    }
    if (lower.includes("foster") || lower.includes("pflege")) {
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    }
    return <PawIcon className="h-6 w-6" />;
  };

  return (
    <>
      <JsonLd data={organizationJsonLd(settings.site_name ?? "House of Dogs", settings.tagline)} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/hero-bg.png)" }} aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/80 via-stone-950/50 to-stone-950/20" aria-hidden="true" />
        <div className="container-site relative py-20 text-left sm:py-28 lg:py-32">
          <div className="max-w-xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
              <ShieldIcon className="h-4 w-4 text-brand-300" />
              {settings.tagline ?? "Germany's trusted dog day care directory"}
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-white drop-shadow-lg sm:text-5xl">
              {settings.hero_title ?? t("home.searchTitle")}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-stone-200 drop-shadow">
              {settings.hero_subtitle ?? t("home.searchSubtitle")}
            </p>
            <form action={`/${locale}/directory`} method="get" className="mt-8 flex max-w-lg flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <PinIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  name="q"
                  placeholder={t("home.searchPlaceholder")}
                  aria-label={t("home.searchPlaceholder")}
                  className="h-12 w-full rounded-lg border-0 bg-white/95 pl-10 text-base text-ink shadow-lg placeholder:text-stone-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-300 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary h-12 px-6 text-base shadow-lg">
                {t("home.searchCta")}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categoriesWithCounts.length > 0 && (
        <section className="container-site py-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("home.popularCategories")}</h2>
            <Link href={`/${locale}/directory`} className="text-sm font-semibold text-brand-700 hover:text-brand-800">{t("home.viewAll")} →</Link>
          </div>
          <div className={`mt-6 grid gap-4 ${
            categoriesWithCounts.length <= 2 ? "grid-cols-1 sm:grid-cols-2" :
            categoriesWithCounts.length <= 3 ? "grid-cols-1 sm:grid-cols-3" :
            "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
          }`}>
            {categoriesWithCounts.map((cat) => (
              <Link key={cat.id} href={`/${locale}/categories/${cat.slug}`} className="card group flex items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                  {categoryIcon(cat.name)}
                </span>
                <span>
                  <span className="block text-base font-semibold text-ink group-hover:text-brand-700">{cat.name}</span>
                  <span className="block text-sm text-stone-500">{cat.count} {cat.count === 1 ? "listing" : "listings"}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured listings */}
      {featuredListings.length > 0 && (
        <section className="bg-white py-14">
          <div className="container-site">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("home.featuredShelters")}</h2>
                <p className="mt-1 text-stone-600">{t("home.featuredSheltersSub")}</p>
              </div>
              <Link href={`/${locale}/directory`} className="shrink-0 text-sm font-semibold text-brand-700 hover:text-brand-800">{t("home.viewAll")} →</Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} locale={locale} t={t} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest articles */}
      {articles.length > 0 && (
        <section className="container-site py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("home.latestArticles")}</h2>
              <p className="mt-1 text-stone-600">{t("home.latestArticlesSub")}</p>
            </div>
            <Link href={`/${locale}/articles`} className="shrink-0 text-sm font-semibold text-brand-700 hover:text-brand-800">{t("home.viewAll")} →</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.item.id} article={article} locale={locale} t={t} />
            ))}
          </div>
        </section>
      )}

      {/* Trust strip */}
      <section className="bg-stone-900 py-14 text-white">
        <div className="container-site">
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">{t("home.trustTitle")}</h2>
          <div className="mt-8 grid gap-8 text-center sm:grid-cols-3">
            {([
              { icon: 1, title: t("home.trust1Title"), body: t("home.trust1Body") },
              { icon: 2, title: t("home.trust2Title"), body: t("home.trust2Body") },
              { icon: 3, title: t("home.trust3Title"), body: t("home.trust3Body") },
            ] as const).map((item) => (
              <div key={item.title} className="flex flex-col items-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600/20 text-brand-400">
                  {item.icon === 1 ? <ShieldIcon className="h-6 w-6" /> :
                   item.icon === 2 ? <PawIcon className="h-6 w-6" /> :
                   <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                     <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                   </svg>}
                </span>
                <h3 className="mt-3 font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-300">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
