import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export default async function PagesListPage() {
  await requirePermission("content.read");

  const items = await prisma.contentItem.findMany({
    where: { type: "page" },
    include: { translations: { orderBy: { updatedAt: "desc" } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Pages</h1>
          <p className="mt-1 text-sm text-stone-500">
            Core site pages: About, Contact, Privacy, Terms, Disclaimer.
          </p>
        </div>
        <Link href="/admin/pages/new" className="btn-primary">+ New page</Link>
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3 font-semibold">Page</th>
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
                  No pages yet — generate them in the AI Studio.
                </td>
              </tr>
            )}
            {items.map((item) => {
              const primary = item.translations[0];
              return (
                <tr key={item.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <Link href={`/admin/pages/${item.id}`} className="font-medium text-ink hover:text-brand-700">
                      {primary?.title ?? "Untitled"}
                    </Link>
                    <span className="block font-mono text-xs text-stone-400">/{primary?.slug}</span>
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
                    <Link href={`/admin/pages/${item.id}`} className="btn-ghost px-2.5 text-xs">Edit</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
