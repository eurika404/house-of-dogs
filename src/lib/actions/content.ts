"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import { upsertSeo } from "@/lib/seo";
import { getEnabledLocales, getDefaultLocale } from "@/lib/content";
import { getBoolSetting } from "@/lib/settings";
import { createGenerationJob } from "@/lib/ai/jobs";

type ActionResult = { ok: boolean; error?: string };

// ---------------------------------------------------------------------------
// Create / save
// ---------------------------------------------------------------------------

export async function createContentItem(input: {
  type: "article" | "page";
  locale: string;
  title: string;
  slug?: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const user = await requirePermission("content.create");
  const title = input.title.trim();
  if (title.length < 2) return { ok: false, error: "Title is too short." };

  let slug = slugify(input.slug || title);
  if (!slug) return { ok: false, error: "Could not derive a URL slug from the title." };

  // Slug unique per locale across all content
  let candidate = slug;
  let n = 2;
  while (await prisma.contentTranslation.findFirst({ where: { locale: input.locale, slug: candidate } })) {
    candidate = `${slug}-${n++}`;
  }

  const item = await prisma.contentItem.create({
    data: {
      type: input.type,
      status: "draft",
      authorId: user.id,
      translations: {
        create: {
          locale: input.locale,
          title,
          slug: candidate,
          status: "draft",
        },
      },
    },
  });

  await audit({
    actorId: user.id,
    action: "content.created",
    entityType: "content",
    entityId: item.id,
    metadata: { type: input.type, locale: input.locale, slug: candidate },
  });
  return { ok: true, id: item.id };
}

/** Save a translation. Creates it when the locale doesn't exist yet. */
export async function saveTranslation(input: {
  itemId: string;
  locale: string;
  title: string;
  slug?: string;
  excerpt?: string;
  body?: string;
  changeNote?: string;
}): Promise<{ ok: boolean; slug?: string; error?: string }> {
  const user = await requirePermission("content.edit");
  const item = await prisma.contentItem.findUnique({
    where: { id: input.itemId },
  });
  if (!item) return { ok: false, error: "Content item not found." };

  const title = input.title.trim();
  if (!title) return { ok: false, error: "Title is required." };

  const existing = await prisma.contentTranslation.findUnique({
    where: { contentItemId_locale: { contentItemId: item.id, locale: input.locale } },
  });

  let slug = slugify(input.slug || title);
  let candidate = slug || "untitled";
  let n = 2;
  while (
    await prisma.contentTranslation.findFirst({
      where: { locale: input.locale, slug: candidate, contentItemId: { not: item.id } },
    })
  ) {
    candidate = `${slug}-${n++}`;
  }

  const data = {
    title,
    slug: candidate,
    excerpt: input.excerpt?.trim() || null,
    body: input.body ?? null,
    updatedAt: new Date(),
  };

  const translation = existing
    ? await prisma.contentTranslation.update({ where: { id: existing.id }, data })
    : await prisma.contentTranslation.create({
        data: { contentItemId: item.id, locale: input.locale, status: "draft", ...data },
      });

  // Immutable revision snapshot (keep last 20)
  const version = (await prisma.contentRevision.count({
    where: { translationId: translation.id },
  })) + 1;
  await prisma.contentRevision.create({
    data: {
      translationId: translation.id,
      version,
      snapshot: JSON.stringify(translation),
      createdById: user.id,
      changeNote: input.changeNote || null,
    },
  });
  const revisions = await prisma.contentRevision.findMany({
    where: { translationId: translation.id },
    orderBy: { version: "desc" },
    skip: 20,
    select: { id: true },
  });
  if (revisions.length) {
    await prisma.contentRevision.deleteMany({
      where: { id: { in: revisions.map((r) => r.id) } },
    });
  }

  await audit({
    actorId: user.id,
    action: "content.saved",
    entityType: "content",
    entityId: item.id,
    metadata: { locale: input.locale, slug: candidate },
  });
  return { ok: true, slug: candidate };
}

export async function saveContentMeta(input: {
  itemId: string;
  featuredImage?: string | null;
  categoryIds: string[];
}): Promise<ActionResult> {
  const user = await requirePermission("content.edit");
  const item = await prisma.contentItem.update({
    where: { id: input.itemId },
    data: { featuredImage: input.featuredImage?.trim() || null },
  });
  await prisma.contentCategory.deleteMany({ where: { contentItemId: item.id } });
  if (input.categoryIds.length) {
    await prisma.contentCategory.createMany({
      data: input.categoryIds.map((categoryId) => ({
        contentItemId: item.id,
        categoryId,
      })),
    });
  }
  await audit({
    actorId: user.id,
    action: "content.meta_updated",
    entityType: "content",
    entityId: item.id,
  });
  return { ok: true };
}

export async function saveContentSeo(input: {
  itemId: string;
  locale: string;
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  ogImage?: string;
}): Promise<ActionResult> {
  await requirePermission("content.edit");
  await upsertSeo("content", input.itemId, input.locale, {
    title: input.title,
    description: input.description,
    canonical: input.canonical,
    robots: input.robots,
    ogImage: input.ogImage,
  });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Workflow
// ---------------------------------------------------------------------------

export async function translationAction(input: {
  translationId: string;
  action: "submit_review" | "approve" | "publish" | "schedule" | "unpublish" | "archive" | "back_to_draft";
  publishAt?: string; // ISO datetime for schedule
}): Promise<{ ok: boolean; error?: string; blockers?: string[] }> {
  const user = await requirePermission(
    input.action === "approve" ? "content.review" : input.action === "publish" || input.action === "schedule" ? "content.publish" : "content.edit",
  );

  const translation = await prisma.contentTranslation.findUnique({
    where: { id: input.translationId },
    include: { contentItem: true },
  });
  if (!translation) return { ok: false, error: "Translation not found." };

  if (input.action === "publish" || input.action === "schedule") {
    const blockers: string[] = [];
    if (!translation.title) blockers.push("Title is required.");
    if (!translation.slug) blockers.push("Slug is required.");
    if (!translation.body || translation.body.trim().length < 50) {
      blockers.push("Body must contain at least 50 characters.");
    }
    if (blockers.length) return { ok: false, blockers };
  }

  const now = new Date();
  switch (input.action) {
    case "submit_review":
      await prisma.contentTranslation.update({
        where: { id: translation.id },
        data: { status: "in_review" },
      });
      await prisma.contentItem.update({
        where: { id: translation.contentItemId },
        data: { status: "in_review" },
      });
      break;
    case "approve":
      await prisma.contentTranslation.update({
        where: { id: translation.id },
        data: { status: "approved" },
      });
      await prisma.contentItem.update({
        where: { id: translation.contentItemId },
        data: { status: "approved" },
      });
      break;
    case "publish":
      await prisma.contentTranslation.update({
        where: { id: translation.id },
        data: { status: "published" },
      });
      await prisma.contentItem.update({
        where: { id: translation.contentItemId },
        data: { status: "published", publishedAt: translation.contentItem.publishedAt ?? now },
      });
      break;
    case "schedule": {
      const when = input.publishAt ? new Date(input.publishAt) : null;
      if (!when || Number.isNaN(when.getTime()) || when <= now) {
        return { ok: false, error: "Provide a valid future date/time." };
      }
      await prisma.contentTranslation.update({
        where: { id: translation.id },
        data: { status: "published" },
      });
      await prisma.contentItem.update({
        where: { id: translation.contentItemId },
        data: { status: "scheduled", publishedAt: when, scheduledAt: when },
      });
      break;
    }
    case "unpublish":
      await prisma.contentTranslation.update({
        where: { id: translation.id },
        data: { status: "draft" },
      });
      await prisma.contentItem.update({
        where: { id: translation.contentItemId },
        data: { status: "draft" },
      });
      break;
    case "archive":
      await prisma.contentTranslation.update({
        where: { id: translation.id },
        data: { status: "archived" },
      });
      await prisma.contentItem.update({
        where: { id: translation.contentItemId },
        data: { status: "archived" },
      });
      break;
    case "back_to_draft":
      await prisma.contentTranslation.update({
        where: { id: translation.id },
        data: { status: "draft" },
      });
      break;
  }

  await audit({
    actorId: user.id,
    action: `content.${input.action}`,
    entityType: "content",
    entityId: translation.contentItemId,
    metadata: { locale: translation.locale, translationId: translation.id },
  });

  // Auto-translate hook: when the default-locale translation is published,
  // generate draft translations into every other enabled locale.
  if (input.action === "publish" || input.action === "schedule") {
    await maybeAutoTranslate(translation.contentItemId, user.id);
  }

  return { ok: true };
}

async function maybeAutoTranslate(itemId: string, userId: string): Promise<void> {
  try {
    const enabled = await getBoolSetting("auto_translate_on_publish", true);
    if (!enabled) return;
    const def = await getDefaultLocale();
    const locales = (await getEnabledLocales())
      .map((l) => l.code)
      .filter((code) => code !== def);
    if (!locales.length) return;

    const translation = await prisma.contentTranslation.findUnique({
      where: { contentItemId_locale: { contentItemId: itemId, locale: def } },
    });
    if (!translation || translation.status !== "published") return;

    await createGenerationJob({
      createdById: userId,
      targetType: "translation",
      brief: { scope: { articles: true, pages: true, listings: false }, itemIds: [itemId], listingIds: [] },
      locales,
    });
  } catch (err) {
    console.error("[auto-translate]", err);
  }
}

export async function restoreRevision(input: { revisionId: string }): Promise<ActionResult> {
  const user = await requirePermission("content.edit");
  const revision = await prisma.contentRevision.findUnique({
    where: { id: input.revisionId },
    include: { translation: true },
  });
  if (!revision) return { ok: false, error: "Revision not found." };

  const snapshot = JSON.parse(revision.snapshot) as {
    title: string;
    slug: string;
    excerpt?: string | null;
    body?: string | null;
  };

  const version = (await prisma.contentRevision.count({
    where: { translationId: revision.translationId },
  })) + 1;
  await prisma.contentTranslation.update({
    where: { id: revision.translationId },
    data: {
      title: snapshot.title,
      slug: snapshot.slug,
      excerpt: snapshot.excerpt ?? null,
      body: snapshot.body ?? null,
    },
  });
  await prisma.contentRevision.create({
    data: {
      translationId: revision.translationId,
      version,
      snapshot: revision.snapshot,
      createdById: user.id,
      changeNote: `Restored from version ${revision.version}`,
    },
  });
  await audit({
    actorId: user.id,
    action: "content.revision_restored",
    entityType: "content",
    entityId: revision.translation.contentItemId,
    metadata: { revisionId: revision.id, version: revision.version },
  });
  return { ok: true };
}

export async function deleteTranslation(input: { translationId: string }): Promise<ActionResult> {
  const user = await requirePermission("content.edit");
  const translation = await prisma.contentTranslation.findUnique({
    where: { id: input.translationId },
  });
  if (!translation) return { ok: false, error: "Translation not found." };
  if (translation.status === "published") {
    return { ok: false, error: "Unpublish the translation before deleting it." };
  }
  await prisma.contentTranslation.delete({ where: { id: translation.id } });
  await audit({
    actorId: user.id,
    action: "content.translation_deleted",
    entityType: "content",
    entityId: translation.contentItemId,
    metadata: { locale: translation.locale },
  });
  return { ok: true };
}

export async function archiveContentItem(input: { itemId: string }): Promise<ActionResult> {
  const user = await requirePermission("content.edit");
  const item = await prisma.contentItem.update({
    where: { id: input.itemId },
    data: { status: "archived" },
  });
  await prisma.contentTranslation.updateMany({
    where: { contentItemId: item.id, status: "published" },
    data: { status: "archived" },
  });
  await audit({
    actorId: user.id,
    action: "content.archived",
    entityType: "content",
    entityId: item.id,
  });
  return { ok: true };
}
