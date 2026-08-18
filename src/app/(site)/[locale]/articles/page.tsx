import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/public/ArticleCard";
import { Pagination } from "@/components/public/Pagination";
import { listArticles, listCategories, resolveLocale } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({
    locale,
    path: `/${locale}/articles`,
    title: locale === "de" ? "Artikel & Ratgeber — Hundeheime in Deutschland" : "Articles & Guides — Dog Shelters in Germany",
    description: locale === "de"
      ? "Ratgeber zur Hundeadoption, Tierheim-Besuche, Kosten und Vorbereitungen. Expertenwissen für zukünftige Hundebesitzer in Deutschland."
      : "Guides on dog adoption, shelter visits, costs, and preparation. Expert advice for future dog owners in Germany.",
  });
}

export default async function ArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!(await resolveLocale(locale))) notFound();
  const sp = await searchParams;
  const catParam = Array.isArray(sp.category) ? sp.category[0] : sp.category;
  const page = Number((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? "1") || 1;

  const t = createTranslator(locale);
  const [result, categories] = await Promise.all([
    listArticles(locale, { page, perPage: 9, categorySlug: catParam }),
    listCategories("article", locale),
  ]);

  return (
    <div className="container-site py-10">
      <header className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          {t("articles.title")}
        </h1>
        <p className="mt-2 text-stone-600">{t("articles.subtitle")}</p>
      </header>

      {categories.length > 0 && (
        <nav className="mt-6 flex flex-wrap gap-2" aria-label={t("common.category")}>
          <Link
            href={`/${locale}/articles`}
            className={`badge border px-3 py-1.5 ${
              !catParam
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {t("directory.filterAll")}
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/${locale}/articles?category=${c.slug}`}
              className={`badge border px-3 py-1.5 ${
                catParam === c.slug
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {result.items.length === 0 ? (
        <div className="card mt-8 px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold">{t("articles.empty")}</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((article) => (
            <ArticleCard key={article.item.id} article={article} locale={locale} t={t} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        pages={result.pages}
        basePath={`/${locale}/articles`}
        params={{ category: catParam }}
        t={t}
      />
    </div>
  );
}
