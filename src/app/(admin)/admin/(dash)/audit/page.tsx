import { AdminPagination } from "@/components/admin/AdminPagination";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("audit.read");
  const sp = await searchParams;
  const page = Math.max(1, Number((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? 1) || 1);
  const perPage = 50;

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { email: true, displayName: true } } },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.auditLog.count(),
  ]);
  const pages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Audit log</h1>
      <p className="mt-1 text-sm text-stone-500">{total} recorded events.</p>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3 font-semibold">Time</th>
              <th className="px-4 py-3 font-semibold">Actor</th>
              <th className="px-4 py-3 font-semibold">Action</th>
              <th className="px-4 py-3 font-semibold">Entity</th>
              <th className="px-4 py-3 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-4 py-2.5 text-stone-500">
                  {new Intl.DateTimeFormat("en", { dateStyle: "short", timeStyle: "medium" }).format(log.createdAt)}
                </td>
                <td className="px-4 py-2.5">{log.actor?.displayName ?? log.actor?.email ?? "system"}</td>
                <td className="px-4 py-2.5 font-medium">{log.action}</td>
                <td className="px-4 py-2.5 text-stone-500">
                  {log.entityType}
                  {log.entityId && <span className="block font-mono text-xs">{log.entityId.slice(0, 8)}…</span>}
                </td>
                <td className="max-w-64 px-4 py-2.5">
                  {log.metadata && (
                    <code className="block truncate text-xs text-stone-500" title={log.metadata}>
                      {log.metadata}
                    </code>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <AdminPagination page={page} pages={pages} basePath="/admin/audit" />
      )}
    </div>
  );
}
