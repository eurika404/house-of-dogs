"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import { upsertSeo } from "@/lib/seo";
import { getBoolSetting } from "@/lib/settings";
import { getEnabledLocales, getDefaultLocale } from "@/lib/content";
import { createGenerationJob } from "@/lib/ai/jobs";
import type { ListingStatus } from "@/lib/constants";

type ActionResult = { ok: boolean; id?: string; error?: string };

export async function saveListingFull(input: {
  id?: string;
  base: {
    name: string;
    slug?: string;
    city?: string;
    region?: string;
    country?: string;
    address?: string;
    website?: string;
    phone?: string;
    email?: string;
    verified?: boolean;
    featured?: boolean;
    coverImage?: string;
    latitude?: number | null;
    longitude?: number | null;
  };
  translation: {
    locale: string;
    name: string;
    shortDescription?: string;
    description?: string;
  };
  seo?: {
    title?: string;
    description?: string;
  };
  categoryIds?: string[];
  hours?: { dayOfWeek: number; openTime?: string; closeTime?: string; isClosed: boolean }[];
  attributes?: { key: string; value: string }[];
}): Promise<ActionResult> {
  const user = await requirePermission(input.id ? "listing.edit" : "listing.create");

  const name = input.base.name.trim();
  if (name.length < 2) return { ok: false, error: "Business name is required." };
  if (!input.translation.name.trim()) {
    return { ok: false, error: `Name for locale "${input.translation.locale}" is required.` };
  }

  const baseSlug = slugify(input.base.slug || `${input.base.name} ${input.base.city ?? ""}`);
  let slug = baseSlug || "listing";
  let n = 2;
  while (
    await prisma.listing.findFirst({
      where: { slug, ...(input.id ? { id: { not: input.id } } : {}) },
    })
  ) {
    slug = `${baseSlug}-${n++}`;
  }

  const baseData = {
    name,
    slug,
    city: input.base.city?.trim() || null,
    region: input.base.region?.trim() || null,
    country: input.base.country?.trim() || "Germany",
    address: input.base.address?.trim() || null,
    website: input.base.website?.trim() || null,
    phone: input.base.phone?.trim() || null,
    email: input.base.email?.trim() || null,
    verified: input.base.verified ?? false,
    featured: input.base.featured ?? false,
    coverImage: input.base.coverImage?.trim() || null,
    latitude: input.base.latitude ?? null,
    longitude: input.base.longitude ?? null,
  };

  const listing = input.id
    ? await prisma.listing.update({ where: { id: input.id }, data: baseData })
    : await prisma.listing.create({ data: { ...baseData, status: "draft", ownerId: user.id } });

  const locale = input.translation.locale;
  await prisma.listingTranslation.upsert({
    where: { listingId_locale: { listingId: listing.id, locale } },
    create: {
      listingId: listing.id,
      locale,
      name: input.translation.name.trim(),
      shortDescription: input.translation.shortDescription?.trim() || null,
      description: input.translation.description ?? null,
    },
    update: {
      name: input.translation.name.trim(),
      shortDescription: input.translation.shortDescription?.trim() || null,
      description: input.translation.description ?? null,
    },
  });

  if (input.seo && (input.seo.title || input.seo.description)) {
    await upsertSeo("listing", listing.id, locale, {
      title: input.seo.title,
      description: input.seo.description,
    });
  }

  if (input.categoryIds) {
    await prisma.listingCategory.deleteMany({ where: { listingId: listing.id } });
    if (input.categoryIds.length) {
      await prisma.listingCategory.createMany({
        data: input.categoryIds.map((categoryId) => ({ listingId: listing.id, categoryId })),
      });
    }
  }

  if (input.hours) {
    await prisma.listingHour.deleteMany({ where: { listingId: listing.id } });
    const rows = input.hours
      .filter((h) => h.openTime || h.closeTime || h.isClosed)
      .map((h) => ({
        listingId: listing.id,
        dayOfWeek: h.dayOfWeek,
        openTime: h.openTime || null,
        closeTime: h.closeTime || null,
        isClosed: h.isClosed,
      }));
    if (rows.length) await prisma.listingHour.createMany({ data: rows });
  }

  if (input.attributes) {
    await prisma.listingAttribute.deleteMany({ where: { listingId: listing.id } });
    const rows = input.attributes
      .filter((a) => a.key.trim() && a.value.trim())
      .map((a) => ({
        listingId: listing.id,
        key: a.key.trim(),
        value: a.value.trim(),
      }));
    if (rows.length) await prisma.listingAttribute.createMany({ data: rows });
  }

  await audit({
    actorId: user.id,
    action: input.id ? "listing.updated" : "listing.created",
    entityType: "listing",
    entityId: listing.id,
    metadata: { slug },
  });
  return { ok: true, id: listing.id };
}

export async function saveListingTranslation(input: {
  listingId: string;
  locale: string;
  name: string;
  shortDescription?: string;
  description?: string;
}): Promise<ActionResult> {
  const user = await requirePermission("listing.edit");
  await prisma.listingTranslation.upsert({
    where: { listingId_locale: { listingId: input.listingId, locale: input.locale } },
    create: {
      listingId: input.listingId,
      locale: input.locale,
      name: input.name.trim(),
      shortDescription: input.shortDescription?.trim() || null,
      description: input.description ?? null,
    },
    update: {
      name: input.name.trim(),
      shortDescription: input.shortDescription?.trim() || null,
      description: input.description ?? null,
    },
  });
  await audit({
    actorId: user.id,
    action: "listing.translation_saved",
    entityType: "listing",
    entityId: input.listingId,
    metadata: { locale: input.locale },
  });
  return { ok: true };
}

export async function setListingStatus(input: {
  listingId: string;
  status: ListingStatus;
  note?: string;
}): Promise<{ ok: boolean; error?: string; blockers?: string[] }> {
  const user = await requirePermission("listing.publish");

  const listing = await prisma.listing.findUnique({
    where: { id: input.listingId },
    include: { translations: true, categories: true },
  });
  if (!listing) return { ok: false, error: "Listing not found." };

  if (input.status === "published") {
    const def = await getDefaultLocale();
    const blockers: string[] = [];
    if (!listing.city) blockers.push("City is required before publishing.");
    if (listing.categories.length === 0) blockers.push("At least one category is required.");
    const tr = listing.translations.find((t) => t.locale === def);
    if (!tr) blockers.push("A description in the default locale (English) is required.");
    else if (!tr.description || tr.description.trim().length < 100) {
      blockers.push("English description must contain at least 100 characters.");
    }
    if (blockers.length) return { ok: false, blockers };
  }

  await prisma.listing.update({
    where: { id: listing.id },
    data: { status: input.status },
  });
  await audit({
    actorId: user.id,
    action: `listing.status_${input.status}`,
    entityType: "listing",
    entityId: listing.id,
    metadata: { note: input.note },
  });

  // Auto-translate the newly published listing into other enabled locales.
  if (input.status === "published") {
    await maybeAutoTranslateListing(listing.id, user.id);
  }
  return { ok: true };
}

async function maybeAutoTranslateListing(listingId: string, userId: string): Promise<void> {
  try {
    const enabled = await getBoolSetting("auto_translate_on_publish", true);
    if (!enabled) return;
    const def = await getDefaultLocale();
    const locales = (await getEnabledLocales())
      .map((l) => l.code)
      .filter((code) => code !== def);
    if (!locales.length) return;

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      include: { translations: true },
    });
    if (!listing) return;
    const missing = locales.filter(
      (code) => !listing.translations.some((t) => t.locale === code),
    );
    if (!missing.length) return;

    await createGenerationJob({
      createdById: userId,
      targetType: "translation",
      brief: { scope: { articles: false, pages: false, listings: true }, itemIds: [], listingIds: [listingId] },
      locales: missing,
    });
  } catch (err) {
    console.error("[auto-translate listing]", err);
  }
}

export async function archiveListing(input: { listingId: string }): Promise<ActionResult> {
  return setListingStatus({ listingId: input.listingId, status: "archived" });
}
