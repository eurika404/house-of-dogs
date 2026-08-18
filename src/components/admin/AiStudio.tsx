"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { generateListingAction, generatePageAction } from "@/lib/actions/ai";
import { retryJob, translateMissingContent } from "@/lib/actions/languages";
import { ImportTab } from "@/components/admin/ImportTab";

export type JobRow = {
  id: string;
  targetType: string;
  provider: string;
  model: string | null;
  status: string;
  locales: string;
  error: string | null;
  createdAt: string;
  outputs: { id: string; locale: string; entityType: string | null; entityId: string | null; status: string; errorMessage: string | null }[];
};

export function AiStudio({
  locales,
  defaultLocale,
  listingCategories,
  jobs,
  provider,
}: {
  locales: { code: string; nativeName: string }[];
  defaultLocale: string;
  listingCategories: { id: string; name: string }[];
  jobs: JobRow[];
  provider: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"listing" | "translate" | "page" | "import">("listing");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Listing brief
  const [brief, setBrief] = useState({
    name: "",
    city: "",
    region: "",
    website: "",
    phone: "",
    email: "",
    highlights: "",
    tone: "warm, professional, trustworthy",
    initialStatus: "draft" as "draft" | "pending_review",
  });
  const [listingLocales, setListingLocales] = useState<string[]>([defaultLocale]);
  const [listingCategoriesSel, setListingCategoriesSel] = useState<string[]>([]);

  // Translate
  const [translateLocales, setTranslateLocales] = useState<string[]>([]);

  // Page generation
  const [pageSlug, setPageSlug] = useState("about");
  const [pageLocales, setPageLocales] = useState<string[]>([defaultLocale]);
  const [pageBrand, setPageBrand] = useState("House of Dogs");
  const [pageDescription, setPageDescription] = useState(
    "A directory of dog shelters (Tierheime) across Germany helping people adopt shelter dogs.",
  );

  const hasRunningJob = jobs.some((j) => j.status === "queued" || j.status === "running");

  useEffect(() => {
    if (!hasRunningJob) return;
    const timer = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(timer);
  }, [hasRunningJob, router]);

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) {
    startTransition(async () => {
      const result = await fn();
      setMessage(
        result.ok
          ? { kind: "ok", text: okText }
          : { kind: "error", text: result.error ?? "Something went wrong." },
      );
      router.refresh();
    });
  }

  const toggle = (list: string[], set: (v: string[]) => void, code: string) =>
    set(list.includes(code) ? list.filter((c) => c !== code) : [...list, code]);

  function LocaleChips({
    selected,
    onToggle,
  }: {
    selected: string[];
    onToggle: (code: string) => void;
  }) {
    return (
      <div className="flex flex-wrap gap-2">
        {locales.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => onToggle(l.code)}
            className={`badge border px-3 py-1.5 ${
              selected.includes(l.code)
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {l.nativeName} ({l.code.toUpperCase()})
          </button>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">AI Studio</h1>
          <p className="mt-1 text-sm text-stone-500">
            Provider: <span className="font-medium text-stone-700">{provider}</span> · outputs are always
            saved as drafts for human review.
          </p>
        </div>
      </div>

      {message && (
        <p
          role="status"
          className={`mt-4 rounded-lg px-3.5 py-2.5 text-sm ${
            message.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </p>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {(
          [
            ["listing", "Generate shelter listing"],
            ["translate", "Auto-translate content"],
            ["page", "Generate core pages"],
            ["import", "📥 Bulk Import"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`badge border px-3.5 py-2 ${
              tab === key
                ? "border-stone-800 bg-stone-800 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "listing" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            className="card space-y-4 p-5 lg:col-span-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                () =>
                  generateListingAction({
                    brief: { ...brief, categoryIds: listingCategoriesSel },
                    locales: listingLocales,
                  }),
                "Generation queued — the shelter will appear as a draft in Listings.",
              );
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="b-name">Shelter name *</label>
                <input
                  id="b-name"
                  className="input"
                  required
                  value={brief.name}
                  onChange={(e) => setBrief({ ...brief, name: e.target.value })}
                  placeholder="Tierheim Musterstadt"
                />
              </div>
              <div>
                <label className="label" htmlFor="b-city">City *</label>
                <input
                  id="b-city"
                  className="input"
                  required
                  value={brief.city}
                  onChange={(e) => setBrief({ ...brief, city: e.target.value })}
                  placeholder="Berlin"
                />
              </div>
              <div>
                <label className="label" htmlFor="b-region">State / Bundesland</label>
                <input
                  id="b-region"
                  className="input"
                  value={brief.region}
                  onChange={(e) => setBrief({ ...brief, region: e.target.value })}
                  placeholder="Berlin"
                />
              </div>
              <div>
                <label className="label" htmlFor="b-website">Website</label>
                <input
                  id="b-website"
                  className="input"
                  value={brief.website}
                  onChange={(e) => setBrief({ ...brief, website: e.target.value })}
                  placeholder="https://…"
                />
              </div>
              <div>
                <label className="label" htmlFor="b-phone">Phone</label>
                <input
                  id="b-phone"
                  className="input"
                  value={brief.phone}
                  onChange={(e) => setBrief({ ...brief, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="label" htmlFor="b-email">Email</label>
                <input
                  id="b-email"
                  type="email"
                  className="input"
                  value={brief.email}
                  onChange={(e) => setBrief({ ...brief, email: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="b-highlights">
                  Known facts / highlights (optional)
                </label>
                <textarea
                  id="b-highlights"
                  className="input"
                  rows={2}
                  value={brief.highlights}
                  onChange={(e) => setBrief({ ...brief, highlights: e.target.value })}
                  placeholder="e.g. founded 1998, focus on senior dogs, volunteer program, ca. 150 animals"
                />
                <p className="mt-1 text-xs text-stone-400">
                  Only provided facts are used — the AI will not invent statistics.
                </p>
              </div>
            </div>

            <div>
              <p className="label">Categories</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {listingCategories.map((c) => (
                  <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-brand-600"
                      checked={listingCategoriesSel.includes(c.id)}
                      onChange={(e) =>
                        setListingCategoriesSel((prev) =>
                          e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id),
                        )
                      }
                    />
                    {c.name}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="label">Generate content in</p>
              <LocaleChips
                selected={listingLocales}
                onToggle={(code) => toggle(listingLocales, setListingLocales, code)}
              />
            </div>

            <button type="submit" disabled={pending} className="btn-primary">
              {pending ? "Queueing…" : "Generate shelter listing"}
            </button>
          </form>

          <aside className="card h-fit p-5 text-sm text-stone-600">
            <h2 className="font-semibold text-ink">How it works</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-4">
              <li>Enter the verified facts about the shelter.</li>
              <li>AI writes name, short & full descriptions, and SEO metadata for each selected language.</li>
              <li>The shelter is created as a <strong>draft</strong> — review it in Listings, then publish.</li>
            </ol>
            <p className="mt-4 text-xs text-stone-400">
              With the mock provider (offline development) content is templated. Configure a real
              provider in Settings for production-quality output.
            </p>
          </aside>
        </div>
      )}

      {tab === "translate" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            className="card space-y-4 p-5 lg:col-span-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                () => translateMissingContent({ locales: translateLocales }),
                "Translation job queued — drafts will appear in the content editors.",
              );
            }}
          >
            <p className="text-sm text-stone-600">
              Generates AI draft translations (from English) for every published article, page, and
              shelter that is missing a translation in the selected languages.
            </p>
            <div>
              <p className="label">Target languages</p>
              <LocaleChips
                selected={translateLocales}
                onToggle={(code) => toggle(translateLocales, setTranslateLocales, code)}
              />
            </div>
            <button type="submit" disabled={pending || translateLocales.length === 0} className="btn-primary">
              {pending ? "Queueing…" : "Translate missing content"}
            </button>
          </form>
          <aside className="card h-fit p-5 text-sm text-stone-600">
            <h2 className="font-semibold text-ink">Good to know</h2>
            <ul className="mt-3 list-disc space-y-2 pl-4">
              <li>Source is always the English (default) content.</li>
              <li>Drafts never replace published translations.</li>
              <li>Publishing new English content can also auto-queue translations (see Settings).</li>
            </ul>
          </aside>
        </div>
      )}

      {tab === "page" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            className="card space-y-4 p-5 lg:col-span-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                () =>
                  generatePageAction({
                    brief: {
                      pageSlug,
                      brand: pageBrand,
                      description: pageDescription,
                    },
                    locales: pageLocales,
                  }),
                "Page generation queued — results are saved as drafts.",
              );
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="p-slug">Page</label>
                <select
                  id="p-slug"
                  className="input"
                  value={pageSlug}
                  onChange={(e) => setPageSlug(e.target.value)}
                >
                  {["about", "contact", "privacy", "terms", "disclaimer"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="p-brand">Brand</label>
                <input
                  id="p-brand"
                  className="input"
                  value={pageBrand}
                  onChange={(e) => setPageBrand(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-desc">Site description for context</label>
                <textarea
                  id="p-desc"
                  className="input"
                  rows={2}
                  value={pageDescription}
                  onChange={(e) => setPageDescription(e.target.value)}
                />
              </div>
            </div>
            <div>
              <p className="label">Generate for</p>
              <LocaleChips
                selected={pageLocales}
                onToggle={(code) => toggle(pageLocales, setPageLocales, code)}
              />
            </div>
            <button type="submit" disabled={pending} className="btn-primary">
              {pending ? "Queueing…" : "Generate page drafts"}
            </button>
            <p className="text-xs text-stone-400">
              Legal pages (privacy/terms/disclaimer) always require human legal review before publishing.
            </p>
          </form>
          <aside className="card h-fit p-5 text-sm text-stone-600">
            <h2 className="font-semibold text-ink">Note</h2>
            <p className="mt-3">
              Existing published translations are never overwritten. If a draft translation already
              exists, it will be updated with the new draft.
            </p>
          </aside>
        </div>
      )}

      {tab === "import" && (
        <div className="mt-6">
          <ImportTab locales={locales} />
        </div>
      )}

      {/* Jobs */}
      <section className="mt-10">
        <h2 className="font-display text-lg font-bold">Generation jobs</h2>
        {hasRunningJob && (
          <p className="mt-1 text-xs text-sky-700">Jobs are running — this list refreshes automatically…</p>
        )}
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
                <th className="px-4 py-3 font-semibold">Job</th>
                <th className="px-4 py-3 font-semibold">Provider</th>
                <th className="px-4 py-3 font-semibold">Languages</th>
                <th className="px-4 py-3 font-semibold">Outputs</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {jobs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                    No jobs yet — generate something above.
                  </td>
                </tr>
              )}
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-3 font-medium capitalize">{job.targetType}</td>
                  <td className="px-4 py-3 text-stone-600">
                    {job.provider}
                    {job.model && <span className="block text-xs text-stone-400">{job.model}</span>}
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {JSON.parse(job.locales).join(", ")}
                  </td>
                  <td className="px-4 py-3">
                    {job.outputs.length === 0 ? (
                      <span className="text-stone-400">—</span>
                    ) : (
                      <ul className="space-y-0.5 text-xs">
                        {job.outputs.slice(0, 4).map((o) => (
                          <li key={o.id} className="flex items-center gap-1.5">
                            <span className="font-medium">{o.locale.toUpperCase()}</span>
                            {o.entityType && <span className="text-stone-400">{o.entityType}</span>}
                            {o.status === "failed" ? (
                              <span className="text-red-700" title={o.errorMessage ?? ""}>failed</span>
                            ) : (
                              <span className={o.status === "published" ? "text-emerald-700" : "text-stone-500"}>
                                {o.status}
                              </span>
                            )}
                            {o.entityId && (
                              <Link
                                href={
                                  o.entityType === "listing"
                                    ? `/admin/listings/${o.entityId}`
                                    : `/admin/articles/${o.entityId}`
                                }
                                className="text-brand-700 hover:underline"
                              >
                                open
                              </Link>
                            )}
                          </li>
                        ))}
                        {job.outputs.length > 4 && (
                          <li className="text-stone-400">+{job.outputs.length - 4} more…</li>
                        )}
                      </ul>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={job.status} />
                    {job.error && (
                      <span className="mt-1 block max-w-48 text-xs text-red-700" title={job.error}>
                        {job.error.slice(0, 60)}…
                      </span>
                    )}
                    {(job.status === "failed" || job.status === "partial") && (
                      <button
                        type="button"
                        disabled={pending}
                        className="btn-ghost mt-1 px-2 py-1 text-xs"
                        onClick={() => run(() => retryJob({ jobId: job.id }), "Job requeued.")}
                      >
                        Retry
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-stone-500">
                    {new Date(job.createdAt).toLocaleString("en", { dateStyle: "short", timeStyle: "short" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
