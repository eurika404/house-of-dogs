import { SettingsForm } from "@/components/admin/SettingsForm";
import { requirePermission } from "@/lib/auth/session";
import { availableProviders, getProviderDbKeys } from "@/lib/ai/provider";
import { getEnabledLocales } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/db";

export default async function SettingsPage() {
  await requirePermission("settings.manage");

  const [settings, locales, providerSetting, providers, dbKeys] = await Promise.all([
    getSettings(),
    getEnabledLocales(),
    prisma.siteSetting.findUnique({ where: { key_locale: { key: "ai_provider", locale: "" } } }),
    availableProviders(),
    getProviderDbKeys(),
  ]);

  // Locale-specific settings (hero copy etc.)
  const localizedRows = await prisma.siteSetting.findMany({
    where: { locale: { not: "" } },
  });
  const localized: Record<string, Record<string, string>> = {};
  for (const row of localizedRows) {
    localized[row.key] ??= {};
    localized[row.key][row.locale] = row.value;
  }

  // Strip large base64 values — images are served via /api/site-logo and /api/site-favicon
  const { site_logo, site_favicon, ...formSettings } = settings;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-stone-500">Site identity, homepage copy, and AI configuration.</p>
      <div className="mt-6">
        <SettingsForm
          initial={formSettings}
          localizedInitial={localized}
          enabledLocales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
          aiProviders={providers}
          currentAiProvider={providerSetting?.value ?? settings.ai_provider ?? "gemini"}
          dbKeys={dbKeys}
          hasLogo={Boolean(site_logo)}
          hasFavicon={Boolean(site_favicon)}
        />
      </div>
    </div>
  );
}
