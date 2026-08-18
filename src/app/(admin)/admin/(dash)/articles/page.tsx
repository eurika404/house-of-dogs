import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const STATUS_TABS = ["all", "draft", "in_review", "approved", "scheduled", "published", "archived"];

export default async function ArticlesListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.read");
  const sp = await searchParams;
  const status = (Array.isArray(sp.status) ? sp.status[0] : sp.status) ?? "all";
  const page = Math.max(1, Number((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? 1) || 1);
  const perPage = 20;

  const where = {
    type: "article" as const,
    ...(status !== "all" ? { status } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.contentItem.findMany({
      where,
      include: {
        translations: { orderBy: { updatedAt: "desc" } },
        categories: { include: { category: { include: { translations: true } } } },
        author: { select: { displayName: true, email: true } },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.contentItem.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Articles</h1>
        <Link href="/admin/articles/new" className="btn-primary">+ New article</Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {STATUS_TABS.map((s) => (
          <Link
            key={s}
            href={s === "all" ? "/admin/articles" : `/admin/articles?status=${s}`}
            className={`badge border px-3 py-1.5 capitalize ${
              s === status
                ? "border-stone-800 bg-stone-800 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {s.replace("_", " ")}
          </Link>
        ))}
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3 font-semibold">Title</th>
              <th className="px-4 py-3 font-semibold">Languages</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Updated</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-stone-500">
                  No articles found.
                </td>
              </tr>
            )}
            {items.map((item) => {
              const primary = item.translations[0];
              return (
                <tr key={item.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <Link href={`/admin/articles/${item.id}`} className="font-medium text-ink hover:text-brand-700">
                      {primary?.title ?? "Untitled"}
                    </Link>
                    {item.categories.length > 0 && (
                      <span className="block text-xs text-stone-400">
                        {item.categories.map((c) => c.category.translations[0]?.name).filter(Boolean).join(", ")}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {item.translations.map((t) => (
                        <span key={t.id} className="badge bg-stone-100 text-stone-700" title={t.status}>
                          {t.locale.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3 text-stone-500">
                    {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(item.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/articles/${item.id}`} className="btn-ghost px-2.5 text-xs">
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <AdminPagination
          page={page}
          pages={pages}
          basePath="/admin/articles"
          params={{ status: status !== "all" ? status : undefined }}
        />
      )}
    </div>
  );
}
