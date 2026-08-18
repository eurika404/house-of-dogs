"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { createGenerationJob } from "@/lib/ai/jobs";

const LOCALE_PRESETS: Record<string, { name: string; nativeName: string; direction: string }> = {
  en: { name: "English", nativeName: "English", direction: "ltr" },
  de: { name: "German", nativeName: "Deutsch", direction: "ltr" },
  fr: { name: "French", nativeName: "Français", direction: "ltr" },
  es: { name: "Spanish", nativeName: "Español", direction: "ltr" },
  it: { name: "Italian", nativeName: "Italiano", direction: "ltr" },
  nl: { name: "Dutch", nativeName: "Nederlands", direction: "ltr" },
  pl: { name: "Polish", nativeName: "Polski", direction: "ltr" },
  tr: { name: "Turkish", nativeName: "Türkçe", direction: "ltr" },
  ru: { name: "Russian", nativeName: "Русский", direction: "ltr" },
};

export async function setLocaleEnabled(input: {
  code: string;
  enabled: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("languages.manage");
  const locale = await prisma.locale.findUnique({ where: { code: input.code } });
  if (!locale) return { ok: false, error: "Locale not found." };
  if (!input.enabled && locale.isDefault) {
    return { ok: false, error: "The default locale cannot be disabled." };
  }
  await prisma.locale.update({
    where: { code: input.code },
    data: { enabled: input.enabled },
  });
  await audit({
    actorId: user.id,
    action: input.enabled ? "locale.enabled" : "locale.disabled",
    entityType: "locale",
    entityId: input.code,
  });
  return { ok: true };
}

export async function addLocale(input: {
  code: string;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("languages.manage");
  const code = input.code.trim().toLowerCase();
  if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(code)) {
    return { ok: false, error: "Use a valid locale code, e.g. de, fr, or pt-BR." };
  }
  const preset = LOCALE_PRESETS[code] ?? {
    name: code.toUpperCase(),
    nativeName: code.toUpperCase(),
    direction: "ltr",
  };
  await prisma.locale.upsert({
    where: { code },
    create: { code, ...preset, enabled: true, isDefault: false },
    update: { enabled: true },
  });
  await audit({
    actorId: user.id,
    action: "locale.added",
    entityType: "locale",
    entityId: code,
  });
  return { ok: true };
}

/** Kick off AI translation of all missing content for the given locales. */
export async function translateMissingContent(input: {
  locales: string[];
}): Promise<{ ok: boolean; jobId?: string; error?: string }> {
  const user = await requirePermission("ai.generate");
  if (!input.locales.length) return { ok: false, error: "Select at least one locale." };

  const def = await prisma.locale.findFirst({ where: { isDefault: true } });
  const targets = input.locales.filter((l) => l !== def?.code);
  if (!targets.length) return { ok: false, error: "Pick a locale other than the default." };

  const { jobId } = await createGenerationJob({
    createdById: user.id,
    targetType: "translation",
    brief: { scope: { articles: true, pages: true, listings: true }, itemIds: [], listingIds: [] },
    locales: targets,
  });
  await audit({
    actorId: user.id,
    action: "ai.translate_missing",
    entityType: "ai_job",
    entityId: jobId,
    metadata: { locales: targets },
  });
  return { ok: true, jobId };
}

export async function retryJob(input: { jobId: string }): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("ai.generate");
  const job = await prisma.aiGenerationJob.findUnique({ where: { id: input.jobId } });
  if (!job) return { ok: false, error: "Job not found." };
  await prisma.aiGenerationJob.update({
    where: { id: job.id },
    data: { status: "queued", errorMessage: null },
  });
  const { startJob } = await import("@/lib/ai/jobs");
  startJob(job.id);
  await audit({
    actorId: user.id,
    action: "ai.job_retried",
    entityType: "ai_job",
    entityId: job.id,
  });
  return { ok: true };
}
