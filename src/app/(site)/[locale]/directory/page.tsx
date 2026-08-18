import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingCard } from "@/components/public/ListingCard";
import { Pagination } from "@/components/public/Pagination";
import { listCategories, resolveLocale } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { distinctLocations, listListings } from "@/lib/listings";
import { buildMetadata } from "@/lib/seo";

type SearchParams = Record<string, string | string[] | undefined>;

function one(params: SearchParams, key: string): string | undefined {
  const v = params[key];
  return Array.isArray(v) ? v[0] : v;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = createTranslator(locale);
  return buildMetadata({
    locale,
    path: `/${locale}/directory`,
    title: locale === "de" ? "Hundetagesbetreuung in Deutschland — Verzeichnis" : "Dog Day Care in Germany — Directory",
    description: locale === "de"
      ? "Finden Sie Tierheime, Hundeschutzhöfe und Hundebetreuung in Ihrer Nähe. Durchsuchen Sie unser Verzeichnis mit über 650 Einträgen in ganz Deutschland."
      : "Find trusted dog day care centers and care services near you. Browse our directory of 650+ verified listings across Germany.",
  });
}

export default async function DirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  if (!(await resolveLocale(locale))) notFound();
  const sp = await searchParams;

  const t = createTranslator(locale);
  const q = one(sp, "q");
  const city = one(sp, "city");
  const region = one(sp, "region");
  const category = one(sp, "category");
  const verified = one(sp, "verified") === "1";
  const sort = (one(sp, "sort") ?? "relevance") as "relevance" | "newest" | "az";
  const page = Number(one(sp, "page") ?? "1") || 1;

  const [result, categories, locations] = await Promise.all([
    listListings(locale, {
      q,
      city,
      region,
      categorySlug: category,
      verified,
      sort,
      page,
      perPage: 12,
    }),
    listCategories("listing", locale),
    distinctLocations(),
  ]);

  const activeFilters = [
    q && { label: `"${q}"`, key: "q" },
    city && { label: city, key: "city" },
    region && { label: region, key: "region" },
    category &&
      (() => {
        const cat = categories.find((c) => c.slug === category);
        return cat ? { label: cat.name, key: "category" } : null;
      })(),
    verified && { label: t("listing.verified"), key: "verified" },
  ].filter((x): x is { label: string; key: string } => x !== null && x !== undefined);

  const clearHref = (keep?: string) => {
    const s = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      const val = Array.isArray(v) ? v[0] : v;
      if (val && k !== "page" && k !== keep) s.set(k, val);
    }
    if (keep) s.delete(keep);
    const qs = s.toString();
    return qs ? `/${locale}/directory?${qs}` : `/${locale}/directory`;
  };

  return (
    <div className="container-site py-10">
      <header className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          {t("directory.title")}
        </h1>
        <p className="mt-2 text-stone-600">{t("directory.subtitle")}</p>
      </header>

      <form
        method="get"
        action={`/${locale}/directory`}
        className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="lg:col-span-2">
          <label className="label" htmlFor="q">{t("directory.filterAll")}</label>
          <input
            id="q"
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t("directory.searchPlaceholder")}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="category">{t("directory.filterCategory")}</label>
          <select id="category" name="category" defaultValue={category ?? ""} className="input">
            <option value="">{t("directory.filterAll")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="city">{t("directory.filterCity")}</label>
          <select id="city" name="city" defaultValue={city ?? ""} className="input">
            <option value="">{t("directory.filterAll")}</option>
            {locations.cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="region">{t("directory.filterRegion")}</label>
          <select id="region" name="region" defaultValue={region ?? ""} className="input">
            <option value="">{t("directory.filterAll")}</option>
            {locations.regions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-stone-700">
            <input
              type="checkbox"
              name="verified"
              value="1"
              defaultChecked={verified}
              className="h-4 w-4 accent-brand-600"
            />
            {t("directory.filterVerified")}
          </label>
        </div>
        <div className="sm:col-span-2 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm text-stone-600" htmlFor="sort">{t("directory.sort")}:</label>
              <select id="sort" name="sort" defaultValue={sort} className="input w-auto py-1.5">
                <option value="relevance">{t("directory.sortRelevance")}</option>
                <option value="newest">{t("directory.sortNewest")}</option>
                <option value="az">{t("directory.sortAZ")}</option>
              </select>
            </div>
            <button type="submit" className="btn-primary">{t("directory.apply")}</button>
          </div>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600" aria-live="polite">
          {t("directory.resultsCount", { count: result.total })}
        </p>
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeFilters.map((f) => (
              <Link
                key={f.key}
                href={clearHref(f.key)}
                className="badge bg-brand-50 text-brand-800 hover:bg-brand-100"
              >
                {f.label} ✕
              </Link>
            ))}
            <Link
              href={`/${locale}/directory`}
              className="text-xs font-medium text-stone-500 underline hover:text-stone-700"
            >
              {t("directory.clearFilters")}
            </Link>
          </div>
        )}
      </div>

      {result.items.length === 0 ? (
        <div className="card mt-8 flex flex-col items-center px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold">{t("directory.noResults")}</p>
          <p className="mt-2 text-stone-600">{t("directory.noResultsHint")}</p>
          <Link href={`/${locale}/directory`} className="btn-secondary mt-6">
            {t("directory.clearFilters")}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} locale={locale} t={t} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        pages={result.pages}
        basePath={`/${locale}/directory`}
        params={{
          q,
          city,
          region,
          category,
          verified: verified ? "1" : undefined,
          sort: sort !== "relevance" ? sort : undefined,
        }}
        t={t}
      />
    </div>
  );
}
