import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

/** Cached settings fetch — revalidates every 60 seconds. */
const getCachedSettings = unstable_cache(
  async (locale: string) => {
    const rows = await prisma.siteSetting.findMany({
      where: locale ? { OR: [{ locale: "" }, { locale }] } : { locale: "" },
    });
    const map: Record<string, string> = {};
    for (const row of [...rows].sort((a) => (a.locale === "" ? -1 : 1))) {
      map[row.key] = row.value;
    }
    return map;
  },
  ["site-settings"],
  { revalidate: 60, tags: ["settings"] },
);

/** Global + locale-specific settings merged (locale overrides global). */
export async function getSettings(
  locale?: string,
): Promise<Record<string, string>> {
  return getCachedSettings(locale ?? "");
}

export async function getSetting(
  key: string,
  locale?: string,
): Promise<string | undefined> {
  const settings = await getSettings(locale);
  return settings[key];
}

export async function getBoolSetting(
  key: string,
  fallback = false,
): Promise<boolean> {
  const value = await getSetting(key);
  if (value === undefined) return fallback;
  return value === "true" || value === "1";
}

export async function setSetting(
  key: string,
  value: string,
  locale = "",
  updatedById?: string,
): Promise<void> {
  await prisma.siteSetting.upsert({
    where: { key_locale: { key, locale } },
    create: { key, value, locale, updatedById: updatedById ?? null },
    update: { value, updatedById: updatedById ?? null },
  });
}
