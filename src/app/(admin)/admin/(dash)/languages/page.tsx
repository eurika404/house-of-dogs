import { LanguagesManager, type LanguageRow } from "@/components/admin/LanguagesManager";
import { requirePermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db";
import { countMissingTranslations } from "@/lib/ai/jobs";

export default async function LanguagesPage() {
  const user = await requirePermission("languages.manage");

  const locales = await prisma.locale.findMany({ orderBy: { code: "asc" } });

  const rows: LanguageRow[] = await Promise.all(
    locales.map(async (l) => ({
      code: l.code,
      name: l.name,
      nativeName: l.nativeName,
      enabled: l.enabled,
      isDefault: l.isDefault,
      missing: l.enabled && !l.isDefault
        ? await countMissingTranslations(l.code)
        : { articles: 0, pages: 0, listings: 0 },
    })),
  );

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Languages</h1>
      <p className="mt-1 text-sm text-stone-500">
        English is the default and fallback language. Enable additional languages, then let AI
        create draft translations from your English content.
      </p>
      <div className="mt-6">
        <LanguagesManager
          locales={rows}
          canTranslate={hasPermission(user.role, "ai.generate")}
        />
      </div>
    </div>
  );
}
