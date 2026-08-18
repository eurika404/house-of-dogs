import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArticleCard } from "@/components/public/ArticleCard";
import { FallbackNotice } from "@/components/public/FallbackNotice";
import { getContentBySlug, getDefaultLocale, listArticles, listPublishedTranslationSlugs, resolveLocale } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { articleJsonLd, breadcrumbJsonLd, JsonLd } from "@/lib/jsonld";
import { renderMarkdown } from "@/lib/markdown";
import { buildMetadata, getSeo, siteUrl } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = await getContentBySlug(locale, slug, "article");
  if (!article) return {};
  const seo = await getSeo("content", article.item.id, locale);
  const [alternates, def] = await Promise.all([
    listPublishedTranslationSlugs(article.item.id),
    getDefaultLocale(),
  ]);
  const languages: Record<string, string> = {};
  for (const alt of alternates) {
    languages[alt.locale] = `${siteUrl()}/${alt.locale}/articles/${alt.slug}`;
  }
  // On fallback, canonical points to the default-locale URL.
  const canonicalPath = article.fallback
    ? `/${def}/articles/${article.translation.slug}`
    : `/${locale}/articles/${article.translation.slug}`;
  return buildMetadata({
    locale,
    path: canonicalPath,
    title: article.translation.title,
    description: article.translation.excerpt ?? undefined,
    seo,
    type: "article",
    ogImage: article.item.featuredImage,
    publishedTime: article.item.publishedAt?.toISOString(),
    languages: Object.keys(languages).length ? languages : undefined,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!(await resolveLocale(locale))) notFound();

  const article = await getContentBySlug(locale, slug, "article");
  if (!article) notFound();

  // An exact translation exists with its own slug — redirect to it so each
  // locale has exactly one URL.
  if (!article.fallback && article.translation.slug !== slug) {
    redirect(`/${locale}/articles/${article.translation.slug}`);
  }

  const t = createTranslator(locale);
  const settings = await getSettings();
  const siteName = settings.site_name ?? "House of Dogs";

  const related = await listArticles(locale, {
    perPage: 3,
    categorySlug: article.categorySlugs[0],
  });
  const relatedFiltered = related.items.filter(
    (a) => a.item.id !== article.item.id,
  );
  const relatedFinal = relatedFiltered.length
    ? relatedFiltered
    : (await listArticles(locale, { perPage: 4 })).items.filter(
        (a) => a.item.id !== article.item.id,
      ).slice(0, 3);

  const url = `${siteUrl()}/${locale}/articles/${article.translation.slug}`;
  const html = renderMarkdown(article.translation.body ?? "");
  const headings = [...(article.translation.body ?? "").matchAll(/^## (.+)$/gm)].map(
    (m) => m[1],
  );

  return (
    <div className="container-site py-10">
      <JsonLd
        data={[
          articleJsonLd({
            title: article.translation.title,
            description: article.translation.excerpt,
            url,
            publishedAt: article.item.publishedAt,
            updatedAt: article.item.updatedAt,
            image: article.item.featuredImage,
            siteName,
          }),
          breadcrumbJsonLd([
            { name: t("nav.home"), url: `${siteUrl()}/${locale}` },
            { name: t("nav.articles"), url: `${siteUrl()}/${locale}/articles` },
            { name: article.translation.title, url },
          ]),
        ]}
      />

      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-sm text-stone-500">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href={`/${locale}`} className="hover:text-brand-700">{t("nav.home")}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/${locale}/articles`} className="hover:text-brand-700">{t("nav.articles")}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-stone-700 line-clamp-2-fix">
              {article.translation.title}
            </li>
          </ol>
        </nav>

        <header className="mt-6">
          <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
            {article.translation.title}
          </h1>
          {article.translation.excerpt && (
            <p className="mt-3 text-lg leading-relaxed text-stone-600">
              {article.translation.excerpt}
            </p>
          )}
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-500">
            {article.item.publishedAt && (
              <span>
                {t("article.published")}:{" "}
                <time dateTime={article.item.publishedAt.toISOString()}>
                  {new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(article.item.publishedAt)}
                </time>
              </span>
            )}
          </p>
        </header>

        {article.fallback && (
          <div className="mt-6">
            <FallbackNotice t={t} />
          </div>
        )}

        {headings.length >= 3 && (
          <nav className="card mt-8 p-5" aria-label="Table of contents">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
              Contents
            </h2>
            <ol className="mt-2 space-y-1.5 text-sm">
              {headings.map((h, i) => (
                <li key={i}>
                  <a
                    href={`#${h.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    className="text-brand-700 hover:underline"
                  >
                    {h}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <article
          className="prose-site mt-8"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <div className="mt-10 border-t border-stone-200 pt-6">
          <Link href={`/${locale}/articles`} className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            ← {t("articles.backToArticles")}
          </Link>
        </div>
      </div>

      {relatedFinal.length > 0 && (
        <section className="mx-auto mt-14 max-w-5xl">
          <h2 className="font-display text-2xl font-bold">{t("articles.related")}</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedFinal.map((rel) => (
              <ArticleCard key={rel.item.id} article={rel} locale={locale} t={t} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
