"use server";

import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { createGenerationJob } from "@/lib/ai/jobs";
import { ListingBriefSchema, PageBriefSchema } from "@/lib/ai/types";
import { prisma } from "@/lib/db";

/** Generate a new directory listing (draft) from a brief, in the chosen locales. */
export async function generateListingAction(input: {
  brief: Record<string, unknown>;
  locales: string[];
}): Promise<{ ok: boolean; jobId?: string; error?: string }> {
  const user = await requirePermission("ai.generate");
  const parsed = ListingBriefSchema.safeParse(input.brief);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.map((i) => i.message).join(" ") };
  }
  if (!input.locales.length) return { ok: false, error: "Select at least one language." };

  const enabled = await prisma.locale.findMany({
    where: { enabled: true, code: { in: input.locales } },
    select: { code: true },
  });
  if (!enabled.length) return { ok: false, error: "Selected languages are not enabled." };

  const { jobId } = await createGenerationJob({
    createdById: user.id,
    targetType: "listing",
    brief: parsed.data,
    locales: enabled.map((l) => l.code),
  });
  await audit({
    actorId: user.id,
    action: "ai.generate_listing",
    entityType: "ai_job",
    entityId: jobId,
    metadata: { name: parsed.data.name, city: parsed.data.city },
  });
  return { ok: true, jobId };
}

/** Generate (or regenerate as draft) one of the core pages. */
export async function generatePageAction(input: {
  brief: Record<string, unknown>;
  locales: string[];
}): Promise<{ ok: boolean; jobId?: string; error?: string }> {
  const user = await requirePermission("ai.generate");
  const parsed = PageBriefSchema.safeParse(input.brief);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.map((i) => i.message).join(" ") };
  }
  if (!input.locales.length) return { ok: false, error: "Select at least one language." };

  const { jobId } = await createGenerationJob({
    createdById: user.id,
    targetType: "page",
    brief: parsed.data,
    locales: input.locales,
  });
  await audit({
    actorId: user.id,
    action: "ai.generate_page",
    entityType: "ai_job",
    entityId: jobId,
    metadata: { pageSlug: parsed.data.pageSlug, locales: input.locales },
  });
  return { ok: true, jobId };
}

/** Translate one content item or listing into a single locale (AI draft). */
export async function translateItemAction(input: {
  kind: "content" | "listing";
  id: string;
  locale: string;
}): Promise<{ ok: boolean; jobId?: string; error?: string }> {
  const user = await requirePermission("ai.generate");
  const locale = await prisma.locale.findUnique({ where: { code: input.locale } });
  if (!locale?.enabled) return { ok: false, error: "That language is not enabled." };

  const { jobId } = await createGenerationJob({
    createdById: user.id,
    targetType: "translation",
    brief: {
      scope: input.kind === "content"
        ? { articles: true, pages: true, listings: false }
        : { articles: false, pages: false, listings: true },
      itemIds: input.kind === "content" ? [input.id] : [],
      listingIds: input.kind === "listing" ? [input.id] : [],
    },
    locales: [input.locale],
  });
  await audit({
    actorId: user.id,
    action: "ai.translate_item",
    entityType: input.kind,
    entityId: input.id,
    metadata: { locale: input.locale },
  });
  return { ok: true, jobId };
}
