import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/public/ArticleCard";
import { ListingCard } from "@/components/public/ListingCard";
import { Pagination } from "@/components/public/Pagination";
import { getCategoryBySlug, listArticles, resolveLocale } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { listListings } from "@/lib/listings";
import { breadcrumbJsonLd, JsonLd } from "@/lib/jsonld";
import { buildMetadata, siteUrl } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = await getCategoryBySlug(locale, slug);
  if (!category) return {};
  return buildMetadata({
    locale,
    path: `/${locale}/categories/${slug}`,
    title: category.name,
    description: category.description ?? undefined,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, slug } = await params;
  if (!(await resolveLocale(locale))) notFound();

  const category = await getCategoryBySlug(locale, slug);
  if (!category) notFound();

  const sp = await searchParams;
  const page = Number((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? "1") || 1;
  const t = createTranslator(locale);
  const isDe = locale === "de";
  const categoryUrl = `${siteUrl()}/${locale}/categories/${slug}`;

  // Editorial intro content for listing categories
  const introText: Record<string, { en: string; de: string }> = {
    default_listing: {
      en: `Browse our curated directory of ${category.name.toLowerCase()} across Germany. Each listing includes contact details, opening hours, services, and directions. Use the search and filters on our directory page to narrow results by city or region.`,
      de: `Durchsuchen Sie unser Verzeichnis von ${category.name.toLowerCase()} in ganz Deutschland. Jeder Eintrag enthält Kontaktdaten, Öffnungszeiten, Dienstleistungen und Anfahrtsbeschreibungen. Nutzen Sie die Such- und Filterfunktionen auf unserer Verzeichnis-Seite, um Ergebnisse nach Stadt oder Region einzugrenzen.`,
    },
    default_article: {
      en: `Read our latest articles and guides about ${category.name.toLowerCase()}. Expert advice and practical tips for dog owners and future adopters in Germany.`,
      de: `Lesen Sie unsere neuesten Artikel und Ratgeber zum Thema ${category.name.toLowerCase()}. Expertenwissen und praktische Tipps für Hundebesitzer und zukünftige Adoptanten in Deutschland.`,
    },
  };

  const intro = category.description
    ? null
    : category.type === "listing"
      ? introText.default_listing
      : introText.default_article;

  return (
    <div className="container-site py-10">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("nav.home"), url: `${siteUrl()}/${locale}` },
          { name: category.name, url: categoryUrl },
        ])}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-stone-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href={`/${locale}`} className="hover:text-brand-700">{t("nav.home")}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-stone-700">{category.name}</li>
        </ol>
      </nav>

      <header className="mt-6 max-w-2xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{category.name}</h1>
        {category.description && (
          <p className="mt-2 text-stone-600">{category.description}</p>
        )}
        {intro && (
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            {isDe ? intro.de : intro.en}
          </p>
        )}
      </header>

      {category.type === "listing" ? (
        <CategoryListings locale={locale} slug={slug} page={page} t={t} />
      ) : (
        <CategoryArticles locale={locale} slug={slug} page={page} t={t} />
      )}
    </div>
  );
}

async function CategoryListings({
  locale,
  slug,
  page,
  t,
}: {
  locale: string;
  slug: string;
  page: number;
  t: ReturnType<typeof createTranslator>;
}) {
  const result = await listListings(locale, { categorySlug: slug, page, perPage: 12 });
  if (result.items.length === 0) {
    return (
      <div className="card mt-8 px-6 py-16 text-center">
        <p className="font-display text-xl font-semibold">{t("directory.noResults")}</p>
        <Link href={`/${locale}/directory`} className="btn-secondary mt-6">
          {t("nav.directory")}
        </Link>
      </div>
    );
  }
  return (
    <>
      <p className="mt-4 text-sm text-stone-600" aria-live="polite">
        {t("directory.resultsCount", { count: result.total })}
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {result.items.map((listing) => (
          <ListingCard key={listing.id} listing={listing} locale={locale} t={t} />
        ))}
      </div>
      <Pagination
        page={page}
        pages={result.pages}
        basePath={`/${locale}/categories/${slug}`}
        params={{}}
        t={t}
      />
    </>
  );
}

async function CategoryArticles({
  locale,
  slug,
  page,
  t,
}: {
  locale: string;
  slug: string;
  page: number;
  t: ReturnType<typeof createTranslator>;
}) {
  const result = await listArticles(locale, { categorySlug: slug, page, perPage: 12 });
  if (result.items.length === 0) {
    return (
      <div className="card mt-8 px-6 py-16 text-center">
        <p className="font-display text-xl font-semibold">{t("articles.empty")}</p>
      </div>
    );
  }
  return (
    <>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {result.items.map((article) => (
          <ArticleCard key={article.item.id} article={article} locale={locale} t={t} />
        ))}
      </div>
      <Pagination
        page={page}
        pages={result.pages}
        basePath={`/${locale}/categories/${slug}`}
        params={{}}
        t={t}
      />
    </>
  );
}
