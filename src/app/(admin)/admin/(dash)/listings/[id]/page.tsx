import { notFound } from "next/navigation";
import { ListingEditor, type EditorListing } from "@/components/admin/ListingEditor";
import { requirePermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db";
import { getEnabledLocales, getDefaultLocale } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export default async function ListingEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("listing.read");
  const { id } = await params;

  const def = await getDefaultLocale();
  const [locales, categories] = await Promise.all([
    getEnabledLocales(),
    prisma.categoryTranslation.findMany({
      where: { locale: def, category: { type: "listing" } },
      select: { categoryId: true, name: true },
    }),
  ]);

  if (id === "new") {
    if (!hasPermission(user.role, "listing.create")) notFound();
    return (
      <ListingEditor
        listing={null}
        locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
        categories={categories.map((c) => ({ id: c.categoryId, name: c.name }))}
        defaultLocale={def}
        can={{ publish: hasPermission(user.role, "listing.publish"), ai: hasPermission(user.role, "ai.generate") }}
      />
    );
  }

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      translations: true,
      categories: true,
      hours: true,
      attributes: true,
    },
  });
  if (!listing) notFound();

  const seoRows = await prisma.seoMetadata.findMany({
    where: { entityType: "listing", entityId: id },
  });
  const seo: EditorListing["seo"] = {};
  for (const row of seoRows) {
    seo[row.locale] = { title: row.title ?? undefined, description: row.description ?? undefined };
  }

  const editorListing: EditorListing = {
    id: listing.id,
    slug: listing.slug,
    status: listing.status,
    name: listing.name,
    city: listing.city,
    region: listing.region,
    country: listing.country,
    address: listing.address,
    website: listing.website,
    phone: listing.phone,
    email: listing.email,
    verified: listing.verified,
    featured: listing.featured,
    coverImage: listing.coverImage,
    latitude: listing.latitude,
    longitude: listing.longitude,
    liveUrl:
      listing.status === "published"
        ? `${siteUrl()}/${def}/directory/${listing.slug}`
        : null,
    translations: listing.translations
      .sort((a, b) => (a.locale === def ? -1 : b.locale === def ? 1 : a.locale.localeCompare(b.locale)))
      .map((t) => ({
        locale: t.locale,
        name: t.name,
        shortDescription: t.shortDescription,
        description: t.description,
      })),
    categoryIds: listing.categories.map((c) => c.categoryId),
    hours: listing.hours.map((h) => ({
      dayOfWeek: h.dayOfWeek,
      openTime: h.openTime,
      closeTime: h.closeTime,
      isClosed: h.isClosed,
    })),
    attributes: listing.attributes.map((a) => ({ key: a.key, value: a.value })),
    seo,
  };

  return (
    <ListingEditor
      listing={editorListing}
      locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
      categories={categories.map((c) => ({ id: c.categoryId, name: c.name }))}
      defaultLocale={def}
      can={{ publish: hasPermission(user.role, "listing.publish"), ai: hasPermission(user.role, "ai.generate") }}
    />
  );
}
