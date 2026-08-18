import { notFound } from "next/navigation";
import { ContentEditor, type EditorItem } from "@/components/admin/ContentEditor";
import { requirePermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db";
import { getEnabledLocales, getDefaultLocale } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export default async function ArticleEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("content.read");
  const { id } = await params;

  const def = await getDefaultLocale();
  const [locales, categories] = await Promise.all([
    getEnabledLocales(),
    prisma.categoryTranslation.findMany({
      where: { locale: def, category: { type: "article" } },
      select: { categoryId: true, name: true },
    }),
  ]);

  if (id === "new") {
    if (!hasPermission(user.role, "content.create")) notFound();
    return (
      <ContentEditor
        type="article"
        item={null}
        locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
        categories={categories.map((c) => ({ id: c.categoryId, name: c.name }))}
        defaultLocale={def}
        can={{
          publish: hasPermission(user.role, "content.publish"),
          review: hasPermission(user.role, "content.review"),
          ai: hasPermission(user.role, "ai.generate"),
        }}
      />
    );
  }

  const [item, seoRows] = await Promise.all([
    prisma.contentItem.findUnique({
      where: { id },
      include: {
        translations: true,
        categories: true,
      },
    }),
    prisma.seoMetadata.findMany({ where: { entityType: "content", entityId: id } }),
  ]);
  if (!item || item.type !== "article") notFound();

  const revisionsByLocale: EditorItem["revisions"] = {};
  for (const tr of item.translations) {
    revisionsByLocale[tr.locale] = await prisma.contentRevision.findMany({
      where: { translationId: tr.id },
      orderBy: { version: "desc" },
      take: 10,
    }).then((rows) =>
      rows.map((r) => ({
        id: r.id,
        version: r.version,
        changeNote: r.changeNote,
        createdAt: r.createdAt.toISOString(),
      })),
    );
  }

  const seoByLocale: EditorItem["seo"] = {};
  for (const seo of seoRows) {
    seoByLocale[seo.locale] = {
      title: seo.title ?? undefined,
      description: seo.description ?? undefined,
      canonical: seo.canonical ?? undefined,
      robots: seo.robots ?? undefined,
      ogImage: seo.ogImage ?? undefined,
    };
  }

  const liveTranslation = item.translations.find(
    (t) => t.status === "published" && t.locale === def,
  );

  const editorItem: EditorItem = {
    id: item.id,
    type: "article",
    status: item.status,
    featuredImage: item.featuredImage,
    liveUrl: liveTranslation
      ? `${siteUrl()}/${def}/articles/${liveTranslation.slug}`
      : null,
    translations: item.translations
      .sort((a, b) => (a.locale === def ? -1 : b.locale === def ? 1 : a.locale.localeCompare(b.locale)))
      .map((t) => ({
        id: t.id,
        locale: t.locale,
        title: t.title,
        slug: t.slug,
        excerpt: t.excerpt,
        body: t.body,
        status: t.status,
      })),
    categoryIds: item.categories.map((c) => c.categoryId),
    seo: seoByLocale,
    revisions: revisionsByLocale,
  };

  return (
    <ContentEditor
      type="article"
      item={editorItem}
      locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
      categories={categories.map((c) => ({ id: c.categoryId, name: c.name }))}
      defaultLocale={def}
      can={{
        publish: hasPermission(user.role, "content.publish"),
        review: hasPermission(user.role, "content.review"),
        ai: hasPermission(user.role, "ai.generate"),
      }}
    />
  );
}
