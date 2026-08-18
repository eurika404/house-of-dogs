"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PipelinePanel } from "@/components/admin/PipelinePanel";
import { saveListingFull, saveListingTranslation, setListingStatus } from "@/lib/actions/listings";
import { translateItemAction } from "@/lib/actions/ai";
import { DAYS_OF_WEEK } from "@/lib/constants";

export type EditorListing = {
  id: string;
  slug: string;
  status: string;
  name: string;
  city: string | null;
  region: string | null;
  country: string;
  address: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  verified: boolean;
  featured: boolean;
  coverImage: string | null;
  latitude: number | null;
  longitude: number | null;
  liveUrl: string | null;
  translations: { locale: string; name: string; shortDescription: string | null; description: string | null }[];
  categoryIds: string[];
  hours: { dayOfWeek: number; openTime: string | null; closeTime: string | null; isClosed: boolean }[];
  attributes: { key: string; value: string }[];
  seo: Record<string, { title?: string; description?: string }>;
};

type HourRow = { dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean };

export function ListingEditor({
  listing,
  locales,
  categories,
  defaultLocale,
  can,
}: {
  listing: EditorListing | null;
  locales: { code: string; nativeName: string }[];
  categories: { id: string; name: string }[];
  defaultLocale: string;
  can: { publish: boolean; ai: boolean };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);

  const [activeLocale, setActiveLocale] = useState(
    listing?.translations.find((t) => t.locale === defaultLocale)?.locale ??
      listing?.translations[0]?.locale ??
      defaultLocale,
  );

  const [name, setName] = useState(listing?.name ?? "");
  const [slug, setSlug] = useState(listing?.slug ?? "");
  const [city, setCity] = useState(listing?.city ?? "");
  const [region, setRegion] = useState(listing?.region ?? "");
  const [country, setCountry] = useState(listing?.country ?? "Germany");
  const [address, setAddress] = useState(listing?.address ?? "");
  const [website, setWebsite] = useState(listing?.website ?? "");
  const [phone, setPhone] = useState(listing?.phone ?? "");
  const [email, setEmail] = useState(listing?.email ?? "");
  const [verified, setVerified] = useState(listing?.verified ?? false);
  const [featured, setFeatured] = useState(listing?.featured ?? false);
  const [coverImage, setCoverImage] = useState(listing?.coverImage ?? "");
  const [latitude, setLatitude] = useState(listing?.latitude?.toString() ?? "");
  const [longitude, setLongitude] = useState(listing?.longitude?.toString() ?? "");
  const [categoryIds, setCategoryIds] = useState<string[]>(listing?.categoryIds ?? []);
  const [hours, setHours] = useState<HourRow[]>(
    listing
      ? DAYS_OF_WEEK.map((_, i) => {
          const row = listing.hours.find((h) => h.dayOfWeek === i);
          return {
            dayOfWeek: i,
            openTime: row?.openTime ?? "",
            closeTime: row?.closeTime ?? "",
            isClosed: row?.isClosed ?? false,
          };
        })
      : DAYS_OF_WEEK.map((_, i) => ({ dayOfWeek: i, openTime: "", closeTime: "", isClosed: false })),
  );
  const [attributes, setAttributes] = useState<{ key: string; value: string }[]>(
    listing?.attributes?.length ? listing.attributes : [{ key: "", value: "" }],
  );

  const tr = listing?.translations.find((t) => t.locale === activeLocale);
  const [trName, setTrName] = useState(tr?.name ?? "");
  const [trShort, setTrShort] = useState(tr?.shortDescription ?? "");
  const [trDesc, setTrDesc] = useState(tr?.description ?? "");
  const [seoTitle, setSeoTitle] = useState(listing?.seo[activeLocale]?.title ?? "");
  const [seoDescription, setSeoDescription] = useState(listing?.seo[activeLocale]?.description ?? "");

  useEffect(() => {
    const t = listing?.translations.find((x) => x.locale === activeLocale);
    setTrName(t?.name ?? "");
    setTrShort(t?.shortDescription ?? "");
    setTrDesc(t?.description ?? "");
    setSeoTitle(listing?.seo[activeLocale]?.title ?? "");
    setSeoDescription(listing?.seo[activeLocale]?.description ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLocale, listing]);

  function run(fn: () => Promise<{ ok: boolean; error?: string; blockers?: string[]; id?: string }>, okText: string) {
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        setMessage({ kind: "ok", text: okText });
        if (!listing && result.id) {
          router.replace(`/admin/listings/${result.id}`);
        }
        router.refresh();
      } else {
        setMessage({
          kind: "error",
          text: result.blockers?.join(" ") ?? result.error ?? "Something went wrong.",
        });
      }
    });
  }

  function save() {
    if (listing) {
      return saveListingFull({
        id: listing.id,
        base: {
          name, slug: slug || undefined, city, region, country, address,
          website, phone, email, verified, featured, coverImage,
          latitude: latitude ? Number(latitude) : null,
          longitude: longitude ? Number(longitude) : null,
        },
        translation: { locale: activeLocale, name: trName, shortDescription: trShort, description: trDesc },
        seo: { title: seoTitle, description: seoDescription },
        categoryIds,
        hours,
        attributes,
      });
    }
    return saveListingFull({
      base: { name, city, region, country, address, website, phone, email, verified, featured, coverImage },
      translation: { locale: activeLocale, name: name, shortDescription: trShort, description: trDesc },
      categoryIds,
    });
  }

  const missingLocales = listing
    ? locales.filter((l) => !listing.translations.some((t) => t.locale === l.code))
    : [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/listings" className="btn-ghost px-2 text-sm" aria-label="Back">←</Link>
          <h1 className="font-display text-2xl font-bold">{name || "New shelter"}</h1>
          {listing && <StatusBadge status={listing.status} />}
        </div>
        <div className="flex items-center gap-2">
          {listing?.liveUrl && (
            <a href={listing.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm">
              View live ↗
            </a>
          )}
          <button type="button" disabled={pending} onClick={() => run(save, "Saved.")} className="btn-primary">
            {pending ? "Saving…" : listing ? "Save" : "Create shelter"}
          </button>
        </div>
      </div>

      {message && (
        <div className="mt-4">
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
        </div>
      )}

      {listing && (
        <div className="card mt-4 flex flex-wrap items-center gap-2 p-3">
          <span className="mr-2 text-sm font-medium text-stone-600">Moderation:</span>
          {can.publish && (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => setListingStatus({ listingId: listing.id, status: "pending_review" }), "Moved to review queue.")}
                className="btn-secondary text-sm"
              >
                Submit for review
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => setListingStatus({ listingId: listing.id, status: "published" }), "Published.")}
                className="btn-primary text-sm"
              >
                Publish
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => setListingStatus({ listingId: listing.id, status: "suspended" }), "Suspended.")}
                className="btn-secondary text-sm text-red-700"
              >
                Suspend
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => setListingStatus({ listingId: listing.id, status: "archived" }), "Archived.")}
                className="btn-secondary text-sm text-red-700"
              >
                Archive
              </button>
            </>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {/* Identity */}
          <section className="card p-5">
            <h2 className="font-semibold">Identity</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="l-name">Shelter name</label>
                <input id="l-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="label" htmlFor="l-slug">URL slug</label>
                <input id="l-slug" className="input font-mono text-sm" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" disabled={Boolean(listing)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex cursor-pointer items-center gap-2 self-end text-sm pb-2.5">
                  <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
                  Verified
                </label>
                <label className="flex cursor-pointer items-center gap-2 self-end text-sm pb-2.5">
                  <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                  Featured
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Categories</label>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {categories.map((c) => (
                    <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-brand-600"
                        checked={categoryIds.includes(c.id)}
                        onChange={(e) =>
                          setCategoryIds((prev) =>
                            e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id),
                          )
                        }
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Localized copy */}
          <section className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-2 font-semibold">Localized copy</h2>
              {listing?.translations.map((t) => (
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
                  {t.locale.toUpperCase()}
                </button>
              ))}
              {can.ai && listing && missingLocales.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () => translateItemAction({ kind: "listing", id: listing.id, locale: l.code }),
                      `AI translation for ${l.nativeName} queued.`,
                    )
                  }
                  className="badge border border-dashed border-brand-400 px-3 py-1.5 text-brand-700 hover:bg-brand-50"
                >
                  + AI {l.code.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="label" htmlFor="t-name">Name ({activeLocale})</label>
                <input id="t-name" className="input" value={trName} onChange={(e) => setTrName(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="t-short">Short description</label>
                <textarea id="t-short" className="input" rows={2} maxLength={300} value={trShort} onChange={(e) => setTrShort(e.target.value)} />
                <p className="mt-1 text-xs text-stone-400">{trShort.length}/300</p>
              </div>
              <div>
                <label className="label" htmlFor="t-desc">Full description (Markdown)</label>
                <textarea id="t-desc" className="input min-h-64 font-mono text-sm" value={trDesc} onChange={(e) => setTrDesc(e.target.value)} />
              </div>
            </div>
          </section>

          {/* Hours & attributes */}
          {listing && (
            <>
              <section className="card p-5">
                <h2 className="font-semibold">Opening hours</h2>
                <div className="mt-4 space-y-2">
                  {hours.map((row, idx) => (
                    <div key={row.dayOfWeek} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="w-24 font-medium text-stone-600">{DAYS_OF_WEEK[row.dayOfWeek]}</span>
                      <input
                        type="time"
                        aria-label={`${DAYS_OF_WEEK[row.dayOfWeek]} opens`}
                        className="input w-auto py-1.5"
                        value={row.openTime}
                        disabled={row.isClosed}
                        onChange={(e) =>
                          setHours((prev) => prev.map((r, i) => (i === idx ? { ...r, openTime: e.target.value } : r)))
                        }
                      />
                      <span className="text-stone-400">–</span>
                      <input
                        type="time"
                        aria-label={`${DAYS_OF_WEEK[row.dayOfWeek]} closes`}
                        className="input w-auto py-1.5"
                        value={row.closeTime}
                        disabled={row.isClosed}
                        onChange={(e) =>
                          setHours((prev) => prev.map((r, i) => (i === idx ? { ...r, closeTime: e.target.value } : r)))
                        }
                      />
                      <label className="flex cursor-pointer items-center gap-1.5 text-stone-600">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-red-600"
                          checked={row.isClosed}
                          onChange={(e) =>
                            setHours((prev) => prev.map((r, i) => (i === idx ? { ...r, isClosed: e.target.checked } : r)))
                          }
                        />
                        Closed
                      </label>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card p-5">
                <h2 className="font-semibold">Attributes</h2>
                <p className="mt-1 text-xs text-stone-500">e.g. "Dogs for adoption: yes", "Volunteer program: yes"</p>
                <div className="mt-4 space-y-2">
                  {attributes.map((attr, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        aria-label="Attribute name"
                        className="input flex-1"
                        placeholder="Label"
                        value={attr.key}
                        onChange={(e) =>
                          setAttributes((prev) => prev.map((a, i) => (i === idx ? { ...a, key: e.target.value } : a)))
                        }
                      />
                      <input
                        aria-label="Attribute value"
                        className="input flex-1"
                        placeholder="Value"
                        value={attr.value}
                        onChange={(e) =>
                          setAttributes((prev) => prev.map((a, i) => (i === idx ? { ...a, value: e.target.value } : a)))
                        }
                      />
                      <button
                        type="button"
                        aria-label="Remove attribute"
                        className="btn-ghost px-2.5"
                        onClick={() => setAttributes((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn-secondary mt-3 text-sm"
                  onClick={() => setAttributes((prev) => [...prev, { key: "", value: "" }])}
                >
                  + Add attribute
                </button>
              </section>
            </>
          )}
        </div>

        {/* Side column */}
        <aside className="space-y-5">
          {listing && <PipelinePanel listingId={listing.id} />}
          <section className="card p-4">
            <h2 className="font-semibold">Contact & location</h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="label text-xs" htmlFor="l-website">Website</label>
                <input id="l-website" className="input text-sm" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs" htmlFor="l-phone">Phone</label>
                  <input id="l-phone" className="input text-sm" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <label className="label text-xs" htmlFor="l-email">Email</label>
                  <input id="l-email" type="email" className="input text-sm" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label text-xs" htmlFor="l-address">Street address</label>
                <input id="l-address" className="input text-sm" value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs" htmlFor="l-city">City</label>
                  <input id="l-city" className="input text-sm" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div>
                  <label className="label text-xs" htmlFor="l-region">State (Bundesland)</label>
                  <input id="l-region" className="input text-sm" value={region} onChange={(e) => setRegion(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label text-xs" htmlFor="l-country">Country</label>
                <input id="l-country" className="input text-sm" value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs" htmlFor="l-lat">Latitude</label>
                  <input id="l-lat" className="input text-sm" value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="52.52" />
                </div>
                <div>
                  <label className="label text-xs" htmlFor="l-lng">Longitude</label>
                  <input id="l-lng" className="input text-sm" value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="13.40" />
                </div>
              </div>
            </div>
          </section>

          <section className="card p-4">
            <h2 className="font-semibold">Media</h2>
            <div className="mt-3">
              <label className="label text-xs" htmlFor="l-cover">Cover image URL</label>
              <input id="l-cover" className="input text-sm" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="https://…" />
              {coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverImage} alt="" className="mt-2 h-28 w-full rounded-lg object-cover" />
              )}
            </div>
          </section>

          <section className="card p-4">
            <h2 className="font-semibold">SEO ({activeLocale.toUpperCase()})</h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="label text-xs" htmlFor="l-seo-title">SEO title <span className="text-stone-400">({seoTitle.length}/60)</span></label>
                <input id="l-seo-title" className="input text-sm" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
              </div>
              <div>
                <label className="label text-xs" htmlFor="l-seo-desc">Meta description <span className="text-stone-400">({seoDescription.length}/155)</span></label>
                <textarea id="l-seo-desc" className="input text-sm" rows={3} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} />
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
