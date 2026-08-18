"use server";

import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { setSetting } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { resetAiSettingsCache } from "@/lib/ai/provider";

export async function saveGeneralSettings(input: {
  values: Record<string, string>;
  localizedValues: Record<string, Record<string, string>>; // key -> { locale: value }
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("settings.manage");

  for (const [key, value] of Object.entries(input.values)) {
    await setSetting(key, value, "", user.id);
  }
  for (const [key, byLocale] of Object.entries(input.localizedValues)) {
    for (const [locale, value] of Object.entries(byLocale)) {
      await setSetting(key, value, locale, user.id);
    }
  }

  await audit({
    actorId: user.id,
    action: "settings.updated",
    entityType: "settings",
    metadata: { keys: Object.keys(input.values) },
  });
  return { ok: true };
}

/** Upload a site asset (logo or favicon) as a base64 data URL. */
export async function uploadSiteAsset(input: {
  type: "logo" | "favicon";
  dataUrl: string;
  mimeType: string;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("settings.manage");

  if (!input.dataUrl.startsWith("data:")) {
    return { ok: false, error: "Invalid data URL format." };
  }

  // Size check: 1MB max (base64 inflates ~33%, so 1MB data ≈ 750KB file)
  const sizeBytes = Math.ceil((input.dataUrl.length - input.dataUrl.indexOf(",") - 1) * 0.75);
  if (sizeBytes > 1024 * 1024) {
    return { ok: false, error: `File too large (${Math.round(sizeBytes / 1024)} KB). Max 1 MB.` };
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon", "image/webp", "image/gif"];
  if (!allowedTypes.includes(input.mimeType)) {
    return { ok: false, error: `Unsupported file type: ${input.mimeType}. Use PNG, JPG, SVG, ICO, WebP, or GIF.` };
  }

  const key = input.type === "logo" ? "site_logo" : "site_favicon";
  await setSetting(key, input.dataUrl, "", user.id);

  await audit({
    actorId: user.id,
    action: `settings.${input.type}_uploaded`,
    entityType: "settings",
    metadata: { sizeBytes, mimeType: input.mimeType },
  });
  return { ok: true };
}

/** Remove a site asset (revert to default static files). */
export async function removeSiteAsset(input: {
  type: "logo" | "favicon";
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("settings.manage");
  const key = input.type === "logo" ? "site_logo" : "site_favicon";
  await prisma.siteSetting.deleteMany({ where: { key, locale: "" } });
  await audit({
    actorId: user.id,
    action: `settings.${input.type}_removed`,
    entityType: "settings",
  });
  return { ok: true };
}
/** Save AI provider API keys, base URLs, and model overrides to the database. */
export async function saveAiKeys(input: {
  keys: Record<string, string>;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("settings.manage");

  const ALLOWED_KEYS = new Set([
    "ai_key_gemini", "ai_key_openai", "ai_key_deepseek",
    "ai_key_mimo", "ai_key_custom",
    "ai_mimo_base_url", "ai_custom_base_url",
    "ai_model_gemini", "ai_model_openai", "ai_model_deepseek",
    "ai_model_mimo", "ai_custom_model",
  ]);

  for (const [key, value] of Object.entries(input.keys)) {
    if (!ALLOWED_KEYS.has(key)) continue;
    await setSetting(key, value.trim(), "", user.id);
  }

  resetAiSettingsCache();

  await audit({
    actorId: user.id,
    action: "settings.ai_keys_saved",
    entityType: "settings",
    metadata: {
      providers: Object.keys(input.keys)
        .filter((k) => k.startsWith("ai_key_") && input.keys[k])
        .map((k) => k.replace("ai_key_", "")),
    },
  });
  return { ok: true };
}

export async function setAiProvider(input: {
  provider: string;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("settings.manage");
  const existing = await prisma.siteSetting.findUnique({
    where: { key_locale: { key: "ai_provider", locale: "" } },
  });
  await setSetting("ai_provider", input.provider, "", user.id);
  await prisma.aiProviderConfig.upsert({
    where: { provider: input.provider },
    create: { provider: input.provider, isActive: true },
    update: { isActive: true },
  });
  if (existing && existing.value !== input.provider) {
    await prisma.aiProviderConfig.updateMany({
      where: { provider: existing.value },
      data: { isActive: false },
    });
  }
  await audit({
    actorId: user.id,
    action: "settings.ai_provider",
    entityType: "settings",
    metadata: { provider: input.provider },
  });
  return { ok: true };
}
