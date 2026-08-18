import Link from "next/link";
import Image from "next/image";
import { PawIcon, PinIcon, ShieldIcon } from "@/components/public/PawIcon";
import type { ListingView } from "@/lib/listings";
import type { Translator } from "@/lib/i18n/dictionaries";

export function ListingCard({
  listing,
  locale,
  t,
}: {
  listing: ListingView;
  locale: string;
  t: Translator;
}) {
  return (
    <Link
      href={`/${locale}/directory/${listing.slug}`}
      className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-lg"
    >
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-brand-100 via-brand-200 to-amber-100">
        {listing.coverImage ? (
          <Image
            src={listing.coverImage}
            alt={listing.name}
            width={400}
            height={240}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-brand-400">
            <PawIcon className="h-14 w-14 opacity-70" />
          </div>
        )}
        {listing.verified && (
          <span className="badge absolute right-3 top-3 bg-white/95 text-emerald-800 shadow-sm">
            <ShieldIcon className="h-3.5 w-3.5" />
            {t("listing.verified")}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-semibold leading-snug text-ink group-hover:text-brand-700">
          {listing.name}
        </h3>
        {(listing.city || listing.region) && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
            <PinIcon className="h-3.5 w-3.5 shrink-0" />
            {[listing.city, listing.region].filter(Boolean).join(", ")}
          </p>
        )}
        {listing.shortDescription && (
          <p className="line-clamp-2-fix mt-2 text-sm leading-relaxed text-stone-600">
            {listing.shortDescription}
          </p>
        )}
        {listing.categorySlugs.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {listing.categorySlugs.slice(0, 2).map((c) => (
              <span
                key={c.slug}
                className="badge bg-brand-50 text-brand-800"
              >
                {c.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
