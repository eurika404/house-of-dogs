import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FallbackNotice } from "@/components/public/FallbackNotice";
import { getContentBySlug, getDefaultLocale, listPublishedTranslationSlugs, resolveLocale } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { breadcrumbJsonLd, JsonLd } from "@/lib/jsonld";
import { renderMarkdown } from "@/lib/markdown";
import { buildMetadata, getSeo, siteUrl } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = await getContentBySlug(locale, slug, "page");
  if (!page) return {};
  const seo = await getSeo("content", page.item.id, locale);
  const [alternates, def] = await Promise.all([
    listPublishedTranslationSlugs(page.item.id),
    getDefaultLocale(),
  ]);
  const languages: Record<string, string> = {};
  for (const alt of alternates) {
    languages[alt.locale] = `${siteUrl()}/${alt.locale}/${alt.slug}`;
  }
  const canonicalPath = page.fallback
    ? `/${def}/${page.translation.slug}`
    : `/${locale}/${page.translation.slug}`;
  return buildMetadata({
    locale,
    path: canonicalPath,
    title: page.translation.title,
    description: page.translation.excerpt ?? undefined,
    seo,
    languages: Object.keys(languages).length ? languages : undefined,
  });
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!(await resolveLocale(locale))) notFound();

  const page = await getContentBySlug(locale, slug, "page");
  if (!page) notFound();

  if (!page.fallback && page.translation.slug !== slug) {
    redirect(`/${locale}/${page.translation.slug}`);
  }

  const t = createTranslator(locale);

  return (
    <div className="container-site py-10">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("nav.home"), url: `${siteUrl()}/${locale}` },
          { name: page.translation.title, url: `${siteUrl()}/${locale}/${slug}` },
        ])}
      />
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-sm text-stone-500">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href={`/${locale}`} className="hover:text-brand-700">{t("nav.home")}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-stone-700">
              {page.translation.title}
            </li>
          </ol>
        </nav>

        <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">
          {page.translation.title}
        </h1>

        {page.fallback && (
          <div className="mt-4">
            <FallbackNotice t={t} />
          </div>
        )}

        <article
          className="prose-site mt-8"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(page.translation.body ?? "") }}
        />
      </div>
    </div>
  );
}
