import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { BulkPipelineButton } from "@/components/admin/BulkPipelineButton";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const TABS = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "pending_review", label: "Pending review" },
  { key: "published", label: "Published" },
  { key: "suspended", label: "Suspended" },
  { key: "archived", label: "Archived" },
];

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("listing.read");
  const sp = await searchParams;
  const status = (Array.isArray(sp.status) ? sp.status[0] : sp.status) ?? "all";
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "";
  const page = Math.max(1, Number((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? 1) || 1);
  const perPage = 20;

  const where = {
    ...(status !== "all" ? { status } : {}),
    ...(q ? { OR: [{ name: { contains: q } }, { city: { contains: q } }] } : {}),
  };

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: { translations: true, categories: { include: { category: { include: { translations: true } } } } },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.listing.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / perPage));

  const counts = await prisma.listing.groupBy({ by: ["status"], _count: true });
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Day Care Directory</h1>
          <p className="mt-1 text-sm text-stone-500">
            {countOf("published")} published · {countOf("pending_review")} pending review · {countOf("draft")} drafts
          </p>
        </div>
        <div className="flex gap-2">
          <BulkPipelineButton draftCount={countOf("draft")} />
          <Link href="/admin/ai" className="btn-secondary">AI: generate shelter</Link>
          <Link href="/admin/listings/new" className="btn-primary">+ New listing</Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/admin/listings" : `/admin/listings?status=${tab.key}`}
            className={`badge border px-3 py-1.5 ${
              tab.key === status
                ? "border-stone-800 bg-stone-800 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {tab.label}
            {tab.key !== "all" && ` (${countOf(tab.key)})`}
          </Link>
        ))}
        <form method="get" action="/admin/listings" className="ml-auto flex gap-2">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Search name or city…" className="input w-48 py-1.5 text-sm" />
          <button type="submit" className="btn-secondary text-sm">Search</button>
        </form>
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3 font-semibold">Listing</th>
              <th className="px-4 py-3 font-semibold">Location</th>
              <th className="px-4 py-3 font-semibold">Languages</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Flags</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {listings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                  No listings found.
                </td>
              </tr>
            )}
            {listings.map((listing) => (
              <tr key={listing.id} className="hover:bg-stone-50/70">
                <td className="px-4 py-3">
                  <Link href={`/admin/listings/${listing.id}`} className="font-medium text-ink hover:text-brand-700">
                    {listing.name}
                  </Link>
                  <span className="block font-mono text-xs text-stone-400">/{listing.slug}</span>
                </td>
                <td className="px-4 py-3 text-stone-600">
                  {[listing.city, listing.region].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {listing.translations.map((t) => (
                      <span key={t.id} className="badge bg-stone-100 text-stone-700">{t.locale.toUpperCase()}</span>
                    ))}
                    {listing.translations.length === 0 && <span className="text-stone-400">none</span>}
                  </div>
                </td>
                <td className="px-4 py-3"><StatusBadge status={listing.status} /></td>
                <td className="px-4 py-3 text-xs">
                  {listing.verified && <span className="badge bg-emerald-100 text-emerald-800 mr-1">verified</span>}
                  {listing.featured && <span className="badge bg-brand-100 text-brand-800">featured</span>}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/listings/${listing.id}`} className="btn-ghost px-2.5 text-xs">Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <AdminPagination
          page={page}
          pages={pages}
          basePath="/admin/listings"
          params={{ status: status !== "all" ? status : undefined, q: q || undefined }}
        />
      )}
    </div>
  );
}
