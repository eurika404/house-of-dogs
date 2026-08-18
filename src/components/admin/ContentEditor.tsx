"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { marked } from "marked";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  archiveContentItem,
  createContentItem,
  deleteTranslation,
  restoreRevision,
  saveContentMeta,
  saveContentSeo,
  saveTranslation,
  translationAction,
} from "@/lib/actions/content";
import { translateItemAction } from "@/lib/actions/ai";

export type EditorTranslation = {
  id: string;
  locale: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string | null;
  status: string;
};

export type EditorRevision = {
  id: string;
  version: number;
  changeNote: string | null;
  createdAt: string;
};

export type EditorItem = {
  id: string;
  type: "article" | "page";
  status: string;
  featuredImage: string | null;
  liveUrl: string | null;
  translations: EditorTranslation[];
  categoryIds: string[];
  seo: Record<string, { title?: string; description?: string; canonical?: string; robots?: string; ogImage?: string }>;
  revisions: Record<string, EditorRevision[]>;
};

export function ContentEditor({
  type,
  item,
  locales,
  categories,
  defaultLocale,
  can,
}: {
  type: "article" | "page";
  item: EditorItem | null;
  locales: { code: string; nativeName: string }[];
  categories: { id: string; name: string }[];
  defaultLocale: string;
  can: { publish: boolean; review: boolean; ai: boolean };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [activeLocale, setActiveLocale] = useState(
    item?.translations[0]?.locale ?? defaultLocale,
  );

  const translation = item?.translations.find((t) => t.locale === activeLocale);
  const [title, setTitle] = useState(translation?.title ?? "");
  const [slug, setSlug] = useState(translation?.slug ?? "");
  const [excerpt, setExcerpt] = useState(translation?.excerpt ?? "");
  const [body, setBody] = useState(translation?.body ?? "");
  const [showPreview, setShowPreview] = useState(false);

  const [featuredImage, setFeaturedImage] = useState(item?.featuredImage ?? "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(item?.categoryIds ?? []);
  const seo = item?.seo[activeLocale] ?? {};
  const [seoTitle, setSeoTitle] = useState(seo.title ?? "");
  const [seoDescription, setSeoDescription] = useState(seo.description ?? "");
  const [scheduleAt, setScheduleAt] = useState("");

  useEffect(() => {
    const tr = item?.translations.find((t) => t.locale === activeLocale);
    setTitle(tr?.title ?? "");
    setSlug(tr?.slug ?? "");
    setExcerpt(tr?.excerpt ?? "");
    setBody(tr?.body ?? "");
    setSeoTitle(item?.seo[activeLocale]?.title ?? "");
    setSeoDescription(item?.seo[activeLocale]?.description ?? "");
    setShowPreview(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLocale, item]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (title || body) e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [title, body]);

  const missingLocales = locales.filter(
    (l) => !item?.translations.some((t) => t.locale === l.code),
  );

  const preview = useMemo(
    () => marked.parse(body || "", { async: false }) as string,
    [body],
  );

  function run(fn: () => Promise<{ ok: boolean; error?: string; blockers?: string[] }>, okText?: string) {
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        setMessage({ kind: "ok", text: okText ?? "Saved." });
        router.refresh();
      } else {
        setMessage({
          kind: "error",
          text: result.blockers?.join(" ") ?? result.error ?? "Something went wrong.",
        });
      }
    });
  }

  // ----- New item flow -----
  if (!item) {
    return (
      <div className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">
          New {type === "article" ? "article" : "page"}
        </h1>
        <form
          className="card mt-6 space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(async () => {
              const result = await createContentItem({
                type,
                locale: String(data.get("locale")),
                title: String(data.get("title")),
              });
              if (result.ok && result.id) {
                router.replace(`/admin/${type === "article" ? "articles" : "pages"}/${result.id}`);
              } else {
                setMessage({ kind: "error", text: result.error ?? "Could not create." });
              }
            });
          }}
        >
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input id="title" name="title" required minLength={2} className="input" autoFocus />
          </div>
          <div>
            <label className="label" htmlFor="locale">Language</label>
            <select id="locale" name="locale" defaultValue={defaultLocale} className="input">
              {locales.map((l) => (
                <option key={l.code} value={l.code}>{l.nativeName} ({l.code})</option>
              ))}
            </select>
          </div>
          {message && <Banner message={message} />}
          <button type="submit" disabled={pending} className="btn-primary w-full">
            {pending ? "Creating…" : `Create ${type}`}
          </button>
        </form>
      </div>
    );
  }

  const status = translation?.status ?? "draft";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/${type === "article" ? "articles" : "pages"}`}
            className="btn-ghost px-2 text-sm"
            aria-label="Back to list"
          >
            ←
          </Link>
          <h1 className="font-display text-2xl font-bold">{title || "Untitled"}</h1>
          <StatusBadge status={status} />
        </div>
        <div className="flex items-center gap-2">
          {item.liveUrl && (
            <a href={item.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm">
              View live ↗
            </a>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              run(() =>
                saveTranslation({
                  itemId: item.id,
                  locale: activeLocale,
                  title,
                  slug: slug || undefined,
                  excerpt,
                  body,
                }).then(async (r) => {
                  if (r.ok) {
                    await saveContentMeta({ itemId: item.id, featuredImage, categoryIds: selectedCategories });
                    await saveContentSeo({
                      itemId: item.id,
                      locale: activeLocale,
                      title: seoTitle,
                      description: seoDescription,
                    });
                  }
                  return r;
                }),
                "Saved.",
              )
            }
            className="btn-primary"
          >
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {message && <div className="mt-4"><Banner message={message} /></div>}

      {/* Locale tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
        {item.translations.map((t) => (
          <button
            key={t.locale}
            type="button"
            onClick={() => setActiveLocale(t.locale)}
            className={`badge border px-3 py-1.5 ${
              t.locale === activeLocale
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {t.locale.toUpperCase()} · {t.status}
          </button>
        ))}
        {can.ai && item.translations.length > 0 && missingLocales.map((l) => (
          <button
            key={l.code}
            type="button"
            disabled={pending}
            onClick={() =>
              run(
                () => translateItemAction({ kind: "content", id: item.id, locale: l.code }),
                `AI translation for ${l.nativeName} queued — check AI Studio for progress.`,
              )
            }
            className="badge border border-dashed border-brand-400 px-3 py-1.5 text-brand-700 hover:bg-brand-50"
          >
            + AI translate {l.code.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-4 lg:col-span-2">
          <div>
            <label className="label" htmlFor="ed-title">Title</label>
            <input
              id="ed-title"
              className="input text-lg font-semibold"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="ed-slug">URL slug</label>
            <input
              id="ed-slug"
              className="input font-mono text-sm"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated from title"
            />
          </div>
          <div>
            <label className="label" htmlFor="ed-excerpt">Excerpt</label>
            <textarea
              id="ed-excerpt"
              className="input"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short summary shown in listings and search results"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label mb-0" htmlFor="ed-body">Body (Markdown)</label>
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                {showPreview ? "Edit source" : "Preview"}
              </button>
            </div>
            {showPreview ? (
              <div
                className="prose-site min-h-64 rounded-lg border border-stone-300 bg-white p-4"
                dangerouslySetInnerHTML={{ __html: preview }}
              />
            ) : (
              <textarea
                id="ed-body"
                className="input min-h-96 font-mono text-sm"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={"## Heading\n\nWrite your content in Markdown…"}
              />
            )}
          </div>
        </div>

        {/* Side column */}
        <aside className="space-y-5">
          <div className="card p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
              Workflow
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {status === "draft" && (
                <>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => translationAction({ translationId: translation!.id, action: "submit_review" }), "Submitted for review.")}
                    className="btn-secondary text-sm"
                  >
                    Submit for review
                  </button>
                  {can.publish && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => run(() => translationAction({ translationId: translation!.id, action: "publish" }), "Published.")}
                      className="btn-primary text-sm"
                    >
                      Publish now
                    </button>
                  )}
                </>
              )}
              {status === "in_review" && (
                <>
                  {can.review && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => run(() => translationAction({ translationId: translation!.id, action: "approve" }), "Approved.")}
                      className="btn-primary text-sm"
                    >
                      Approve
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => translationAction({ translationId: translation!.id, action: "back_to_draft" }), "Back to draft.")}
                    className="btn-secondary text-sm"
                  >
                    Back to draft
                  </button>
                </>
              )}
              {status === "approved" && can.publish && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => translationAction({ translationId: translation!.id, action: "publish" }), "Published.")}
                  className="btn-primary text-sm"
                >
                  Publish now
                </button>
              )}
              {status === "published" && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => translationAction({ translationId: translation!.id, action: "unpublish" }), "Unpublished.")}
                  className="btn-secondary text-sm"
                >
                  Unpublish
                </button>
              )}
              {can.publish && (status === "approved" || status === "published" || status === "draft") && (
                <div className="flex w-full items-end gap-2">
                  <div className="flex-1">
                    <label className="label text-xs" htmlFor="schedule">Schedule</label>
                    <input
                      id="schedule"
                      type="datetime-local"
                      className="input py-2 text-sm"
                      value={scheduleAt}
                      onChange={(e) => setScheduleAt(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={pending || !scheduleAt}
                    onClick={() => run(() => translationAction({ translationId: translation!.id, action: "schedule", publishAt: new Date(scheduleAt).toISOString() }), "Scheduled.")}
                    className="btn-secondary text-sm"
                  >
                    Set
                  </button>
                </div>
              )}
            </div>
          </div>

          {type === "article" && (
            <div className="card p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
                Categories
              </h2>
              <div className="mt-3 space-y-2">
                {categories.map((c) => (
                  <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-brand-600"
                      checked={selectedCategories.includes(c.id)}
                      onChange={(e) =>
                        setSelectedCategories((prev) =>
                          e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id),
                        )
                      }
                    />
                    {c.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="card p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
              Media
            </h2>
            <div className="mt-3">
              <label className="label text-xs" htmlFor="cover">Featured image URL</label>
              <input
                id="cover"
                className="input text-sm"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="https://…"
              />
              {featuredImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={featuredImage} alt="" className="mt-2 h-28 w-full rounded-lg object-cover" />
              )}
            </div>
          </div>

          <div className="card p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
              SEO ({activeLocale.toUpperCase()})
            </h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="label text-xs" htmlFor="seo-title">
                  SEO title <span className="text-stone-400">({seoTitle.length}/60)</span>
                </label>
                <input id="seo-title" className="input text-sm" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
              </div>
              <div>
                <label className="label text-xs" htmlFor="seo-desc">
                  Meta description <span className="text-stone-400">({seoDescription.length}/155)</span>
                </label>
                <textarea
                  id="seo-desc"
                  className="input text-sm"
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                />
              </div>
              <div className="rounded-lg bg-stone-50 p-3 text-xs text-stone-500">
                <p className="font-semibold text-stone-700">Search preview</p>
                <p className="mt-1 truncate text-sm text-brand-800">
                  {seoTitle || title || "Untitled"} — House of Dogs
                </p>
                <p className="line-clamp-2-fix">
                  {seoDescription || excerpt || "Add a meta description or excerpt to control the snippet."}
                </p>
              </div>
            </div>
          </div>

          {(item.revisions[activeLocale]?.length ?? 0) > 0 && (
            <div className="card p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
                Revisions ({activeLocale.toUpperCase()})
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {item.revisions[activeLocale].slice(0, 8).map((rev) => (
                  <li key={rev.id} className="flex items-center justify-between gap-2">
                    <span className="min-w-0">
                      <span className="font-medium">v{rev.version}</span>{" "}
                      <span className="text-xs text-stone-500">
                        {new Date(rev.createdAt).toLocaleString("en", { dateStyle: "short", timeStyle: "short" })}
                      </span>
                      {rev.changeNote && (
                        <span className="block truncate text-xs text-stone-400">{rev.changeNote}</span>
                      )}
                    </span>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => run(() => restoreRevision({ revisionId: rev.id }), `Restored v${rev.version}.`)}
                      className="btn-ghost px-2 py-1 text-xs"
                    >
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="card space-y-2 p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
              Danger zone
            </h2>
            {item.translations.length > 1 && translation && translation.status !== "published" && (
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => deleteTranslation({ translationId: translation.id }), `${activeLocale.toUpperCase()} translation deleted.`)}
                className="btn-secondary w-full text-sm text-red-700"
              >
                Delete {activeLocale.toUpperCase()} translation
              </button>
            )}
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => archiveContentItem({ itemId: item.id }), "Archived.")}
              className="btn-secondary w-full text-sm text-red-700"
            >
              Archive {type}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Banner({ message }: { message: { kind: "ok" | "error" | "info"; text: string } }) {
  return (
    <p
      role="status"
      className={`rounded-lg px-3.5 py-2.5 text-sm ${
        message.kind === "ok"
          ? "bg-emerald-50 text-emerald-800"
          : message.kind === "error"
            ? "bg-red-50 text-red-800"
            : "bg-sky-50 text-sky-800"
      }`}
    >
      {message.text}
    </p>
  );
}
