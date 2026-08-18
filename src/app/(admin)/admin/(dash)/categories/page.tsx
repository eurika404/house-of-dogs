import { CategoriesManager, type CategoryRow } from "@/components/admin/CategoriesManager";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getEnabledLocales } from "@/lib/content";

export default async function CategoriesPage() {
  await requirePermission("settings.manage");

  const [rows, listingUse, contentUse, locales] = await Promise.all([
    prisma.category.findMany({ include: { translations: true } }),
    prisma.listingCategory.groupBy({ by: ["categoryId"], _count: true }),
    prisma.contentCategory.groupBy({ by: ["categoryId"], _count: true }),
    getEnabledLocales(),
  ]);

  const useCount = (id: string) =>
    (listingUse.find((u) => u.categoryId === id)?._count ?? 0) +
    (contentUse.find((u) => u.categoryId === id)?._count ?? 0);

  const categories: CategoryRow[] = rows.map((row) => ({
    id: row.id,
    type: row.type,
    usage: useCount(row.id),
    translations: Object.fromEntries(
      row.translations.map((t) => [t.locale, { name: t.name, description: t.description }]),
    ),
  }));

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Categories</h1>
      <p className="mt-1 text-sm text-stone-500">
        Manage directory and article categories per language.
      </p>
      <div className="mt-6">
        <CategoriesManager
          categories={categories}
          locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
        />
      </div>
    </div>
  );
}
