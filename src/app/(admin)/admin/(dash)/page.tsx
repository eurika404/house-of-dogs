import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db";
import { getEnabledLocales, getDefaultLocale } from "@/lib/content";
import { countMissingTranslations } from "@/lib/ai/jobs";
import { getSettings } from "@/lib/settings";

export default async function DashboardPage() {
  const user = await requireUser();
  const def = await getDefaultLocale();

  const [
    articles,
    pages,
    listings,
    scheduled,
    locales,
    jobs,
    auditLogs,
    settings,
  ] = await Promise.all([
    prisma.contentTranslation.groupBy({
      by: ["status"],
      where: { contentItem: { type: "article" }, locale: def },
      _count: true,
    }),
    prisma.contentTranslation.groupBy({
      by: ["status"],
      where: { contentItem: { type: "page" }, locale: def },
      _count: true,
    }),
    prisma.listing.groupBy({ by: ["status"], _count: true }),
    prisma.contentItem.count({
      where: { status: "scheduled", publishedAt: { gt: new Date() } },
    }),
    getEnabledLocales(),
    prisma.aiGenerationJob.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { outputs: true, _count: { select: { outputs: true } } },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { actor: { select: { email: true, displayName: true } } },
    }),
    getSettings(),
  ]);

  const count = (rows: { status: string; _count: number }[], status: string) =>
    rows.find((r) => r.status === status)?._count ?? 0;

  const nonDefaultLocales = locales.filter((l) => l.code !== def);
  const missing = await Promise.all(
    nonDefaultLocales.map(async (l) => ({
      locale: l,
      ...(await countMissingTranslations(l.code)),
    })),
  );
  const missingTotal = missing.reduce(
    (sum, m) => sum + m.articles + m.pages + m.listings,
    0,
  );

  const widgets = [
    {
      label: "Published articles",
      value: count(articles, "published"),
      href: "/admin/articles?status=published",
      show: hasPermission(user.role, "content.read"),
    },
    {
      label: "In review",
      value: count(articles, "in_review") + count(listings, "pending_review"),
      href: "/admin/listings?status=pending_review",
      show: hasPermission(user.role, "content.read"),
    },
    {
      label: "Scheduled",
      value: scheduled,
      href: "/admin/articles",
      show: hasPermission(user.role, "content.read"),
    },
    {
      label: "Published shelters",
      value: count(listings, "published"),
      href: "/admin/listings?status=published",
      show: hasPermission(user.role, "listing.read"),
    },
    {
      label: "Missing translations",
      value: missingTotal,
      href: "/admin/languages",
      show: hasPermission(user.role, "languages.manage"),
    },
    {
      label: "Published pages",
      value: count(pages, "published"),
      href: "/admin/pages",
      show: hasPermission(user.role, "content.read"),
    },
  ].filter((w) => w.show);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-stone-500">
            Welcome back, {user.displayName ?? user.email} · current AI provider:{" "}
            <span className="font-medium text-stone-700">{settings.ai_provider ?? "mock"}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/articles/new" className="btn-primary">+ New article</Link>
          <Link href="/admin/listings/new" className="btn-secondary">+ New shelter</Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {widgets.map((w) => (
          <Link key={w.label} href={w.href} className="card p-4 transition-shadow hover:shadow-md">
            <p className="text-2xl font-bold text-ink">{w.value}</p>
            <p className="mt-1 text-sm text-stone-500">{w.label}</p>
          </Link>
        ))}
      </div>

      {missing.length > 0 && missingTotal > 0 && (
        <div className="card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">Translation coverage</h2>
            <Link href="/admin/languages" className="text-sm font-semibold text-brand-700 hover:underline">
              Manage languages →
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {missing.map((m) => {
              const total = m.articles + m.pages + m.listings;
              return (
                <div key={m.locale.code} className="rounded-lg border border-stone-200 p-3.5">
                  <p className="text-sm font-semibold">
                    {m.locale.nativeName}{" "}
                    <span className="font-normal text-stone-400">({m.locale.code})</span>
                  </p>
                  {total === 0 ? (
                    <p className="mt-1 text-sm text-emerald-700">Complete ✓</p>
                  ) : (
                    <p className="mt-1 text-sm text-stone-600">
                      Missing: {m.articles} articles · {m.pages} pages · {m.listings} shelters
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent AI jobs</h2>
            <Link href="/admin/ai" className="text-sm font-semibold text-brand-700 hover:underline">
              AI Studio →
            </Link>
          </div>
          {jobs.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">No generation jobs yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-stone-100 text-sm">
              {jobs.map((job) => (
                <li key={job.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="font-medium capitalize">{job.targetType}</span>
                    <span className="text-stone-400"> · {job.provider}</span>
                    <span className="block truncate text-xs text-stone-500">
                      {JSON.parse(job.locales).join(", ")} · {job._count.outputs} outputs
                    </span>
                  </span>
                  <StatusBadge status={job.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent activity</h2>
            <Link href="/admin/audit" className="text-sm font-semibold text-brand-700 hover:underline">
              Audit log →
            </Link>
          </div>
          {auditLogs.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">No activity yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-stone-100 text-sm">
              {auditLogs.map((log) => (
                <li key={log.id} className="py-2.5">
                  <p className="font-medium">{log.action}</p>
                  <p className="text-xs text-stone-500">
                    {log.actor?.displayName ?? log.actor?.email ?? "system"} ·{" "}
                    {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(log.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
