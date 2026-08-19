import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FallbackNotice } from "@/components/public/FallbackNotice";
import { ListingCard } from "@/components/public/ListingCard";
import { PawIcon, PinIcon, ShieldIcon } from "@/components/public/PawIcon";
import { resolveLocale } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { renderMarkdown } from "@/lib/markdown";
import { getListingBySlug, getListingAttributes, getListingHours, relatedListings } from "@/lib/listings";
import { animalShelterJsonLd, breadcrumbJsonLd, faqJsonLd, speakableJsonLd, JsonLd } from "@/lib/jsonld";
import { buildMetadata, getSeo, siteUrl } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { DAYS_OF_WEEK } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const listing = await getListingBySlug(locale, slug);
  if (!listing) return {};
  const seo = await getSeo("listing", listing.id, locale);
  return buildMetadata({
    locale,
    path: `/${locale}/directory/${slug}`,
    title: listing.name,
    description: listing.shortDescription ?? undefined,
    seo,
    ogImage: listing.coverImage,
  });
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

function PhoneIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function RouteIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="6" cy="19" r="3" />
      <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
      <circle cx="18" cy="5" r="3" />
    </svg>
  );
}

function GlobeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
    </svg>
  );
}

function ClockIcon({ className = "h-4.5 w-4.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function StarIcon({ filled = true, className = "h-4 w-4" }: { filled?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className} aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!(await resolveLocale(locale))) notFound();

  const listing = await getListingBySlug(locale, slug);
  if (!listing) notFound();

  const t = createTranslator(locale);
  const [hours, attributes, related, aiContent, availableTranslations] = await Promise.all([
    getListingHours(listing.id),
    getListingAttributes(listing.id),
    relatedListings(listing.id, locale, 3),
    prisma.aiContent.findUnique({
      where: { listingId_locale: { listingId: listing.id, locale } },
    }),
    // Check which other locales have translations for this listing
    prisma.listingTranslation.findMany({
      where: { listingId: listing.id },
      select: { locale: true },
    }),
  ]);

  // Bilingual: find other available locale
  const otherLocale = availableTranslations.find((tr) => tr.locale !== locale);

  // Parse attributes
  const ratingAttr = attributes.find((a) => a.key === "Google Rating");
  const ratingMatch = ratingAttr?.value.match(/([\d.]+)\/5.*?(\d+)/);
  const rating = ratingMatch ? Number(ratingMatch[1]) : null;
  const ratingCount = ratingMatch ? Number(ratingMatch[2]) : 0;
  const servicesAttr = attributes.find((a) => a.key === "Services");
  const services = servicesAttr ? servicesAttr.value.split(", ").filter(Boolean) : [];
  const statusAttr = attributes.find((a) => a.key === "Status");
  const isTemporarilyClosed = statusAttr?.value === "Temporarily closed";

  // Parse AI content if available
  const highlights = aiContent?.highlights ? (JSON.parse(aiContent.highlights) as string[]) : [];
  const faq = aiContent?.faq ? (JSON.parse(aiContent.faq) as { question: string; answer: string }[]) : [];
  const reviewSummary = aiContent?.reviewSummary ?? null;

  const listingUrl = `${siteUrl()}/${locale}/directory/${slug}`;
  const locationText = [listing.city, listing.region].filter(Boolean).join(", ");
  const fullAddress = [listing.address, listing.city, listing.region, listing.country].filter(Boolean).join(", ");
  const mapsUrl =
    listing.latitude && listing.longitude
      ? `https://www.google.com/maps?q=${listing.latitude},${listing.longitude}`
      : `https://www.google.com/maps/search/${encodeURIComponent(listing.name + " " + locationText)}`;

  // Current day for hours display
  const today = new Date().getDay();
  const todayHours = hours.find((h) => h.dayOfWeek === today);
  const isOpenToday = todayHours && !todayHours.isClosed && todayHours.openTime && todayHours.closeTime;

  const isDe = locale === "de";
  const L = {
    about: isDe ? "Über" : "About",
    location: isDe ? "Standort" : "Location",
    hours: isDe ? "Öffnungszeiten" : "Opening Hours",
    contact: isDe ? "Kontaktieren" : "Contact",
    callInfo: isDe ? "Für Informationen anrufen" : "Call for information",
    route: isDe ? "Routenplaner" : "Get Directions",
    website: isDe ? "Website" : "Website",
    services: isDe ? "Beliebte Dienstleistungen" : "Popular Services",
    similar: isDe ? "Ähnliche Orte" : "Similar Places",
    reviews: isDe ? "Bewertungen" : "reviews",
    closed: isDe ? "Vorübergehend geschlossen" : "Temporarily closed",
    openToday: isDe ? "Heute geöffnet" : "Open today",
    closedToday: isDe ? "Heute geschlossen" : "Closed today",
    hoursNotAvailable: isDe ? "Öffnungszeiten nicht verfügbar" : "Hours not available",
    phone: isDe ? "Telefon" : "Phone",
    email: isDe ? "E-Mail" : "Email",
    address: isDe ? "Adresse" : "Address",
    verified: isDe ? "Verifiziert" : "Verified",
    highlightsTitle: isDe ? "Das zeichnet uns aus" : "What makes us special",
    faqTitle: isDe ? "Häufige Fragen" : "Frequently Asked Questions",
    description: isDe ? "Beschreibung" : "Description",
    getDirections: isDe ? "Route berechnen" : "Get Directions",
  };

  return (
    <div className="bg-stone-50/60 pb-16">
      <JsonLd
        data={[
          animalShelterJsonLd({
            name: listing.name,
            description: listing.shortDescription,
            address: listing.address,
            city: listing.city,
            region: listing.region,
            country: listing.country,
            phone: listing.phone,
            email: listing.email,
            website: listing.website,
            image: listing.coverImage,
            latitude: listing.latitude,
            longitude: listing.longitude,
            url: listingUrl,
            verified: listing.verified,
            hours,
            rating,
            ratingCount,
          }),
          breadcrumbJsonLd([
            { name: t("nav.home"), url: `${siteUrl()}/${locale}` },
            { name: t("nav.directory"), url: `${siteUrl()}/${locale}/directory` },
            { name: listing.name, url: listingUrl },
          ]),
          speakableJsonLd([".listing-quick-facts", "h1"]),
          ...(faq.length > 0 ? [faqJsonLd(faq)] : []),
        ]}
      />

      {/* Breadcrumb */}
      <div className="border-b border-stone-200/70 bg-white">
        <div className="container-site">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 py-3 text-sm text-stone-500">
            <Link href={`/${locale}`} className="hover:text-brand-700">{t("nav.home")}</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/${locale}/directory`} className="hover:text-brand-700">{t("nav.directory")}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="truncate font-medium text-stone-700">{listing.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero: info left + photo right */}
      <div className="container-site pt-8">
        <div className="grid gap-6 lg:grid-cols-5 lg:items-center">
          <div className="lg:col-span-3">
            <div className="flex flex-wrap items-center gap-2">
              {isTemporarilyClosed ? (
                <span className="badge bg-red-100 text-red-800">⏸ {L.closed}</span>
              ) : listing.verified ? (
                <span className="badge bg-emerald-100 text-emerald-800">
                  <ShieldIcon className="h-3.5 w-3.5" /> {L.verified}
                </span>
              ) : null}
              {listing.categorySlugs.map((c) => (
                <Link
                  key={c.slug}
                  href={`/${locale}/categories/${c.slug}`}
                  className="badge bg-brand-50 text-brand-800 hover:bg-brand-100"
                >
                  {c.name}
                </Link>
              ))}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              {listing.name}
            </h1>

            {rating !== null && (
              <div className="mt-3 flex items-center gap-2">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon key={star} filled={star <= Math.round(rating)} className="h-4.5 w-4.5" />
                  ))}
                </div>
                <span className="text-sm font-semibold text-ink">{rating.toFixed(1)}</span>
                <span className="text-sm text-stone-500">({ratingCount} {L.reviews})</span>
              </div>
            )}

            {locationText && (
              <p className="mt-2 flex items-center gap-1.5 text-stone-600">
                <PinIcon className="h-4 w-4 shrink-0 text-brand-600" />
                {locationText}
              </p>
            )}

            {listing.shortDescription && (
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-stone-600">
                {reviewSummary || listing.shortDescription}
              </p>
            )}

            {listing.fallback && (
              <div className="mt-4">
                <FallbackNotice t={t} />
              </div>
            )}

            {/* Bilingual: link to other language version if available */}
            {otherLocale && (
              <p className="mt-3 text-sm text-stone-500">
                {isDe
                  ? <>Diese Seite ist auch auf <Link href={`/${otherLocale.locale}/directory/${slug}`} className="font-medium text-brand-700 hover:underline">Englisch</Link> verfügbar.</>
                  : <>This page is also available in <Link href={`/${otherLocale.locale}/directory/${slug}`} className="font-medium text-brand-700 hover:underline">German</Link>.</>
                }
              </p>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl shadow-lg">
              {listing.coverImage ? (
                <Image
                  src={listing.coverImage}
                  alt={listing.name}
                  width={600}
                  height={400}
                  className="h-64 w-full object-cover sm:h-72"
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              ) : (
                <div className="h-64 w-full bg-brand-950 sm:h-72">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/default-cover.png" alt="" className="h-full w-full object-cover opacity-80" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="container-site mt-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {listing.phone && (
            <a
              href={`tel:${listing.phone.replace(/\s/g, "")}`}
              className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:border-brand-300 hover:shadow-md"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <PhoneIcon />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-stone-500">{L.callInfo}</span>
                <span className="block truncate text-sm font-semibold text-ink">{listing.phone}</span>
              </span>
            </a>
          )}
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:border-brand-300 hover:shadow-md"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
              <RouteIcon />
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-stone-500">{L.route}</span>
              <span className="block truncate text-sm font-semibold text-ink">{listing.city || listing.region || listing.country}</span>
            </span>
          </a>
          {listing.website && (
            <a
              href={listing.website}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:border-brand-300 hover:shadow-md"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <GlobeIcon />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-stone-500">{L.website}</span>
                <span className="block truncate text-sm font-semibold text-ink">
                  {listing.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </span>
              </span>
            </a>
          )}
        </div>
      </div>

      {/* Main content: sidebar + content */}
      <div className="container-site mt-8 grid gap-8 lg:grid-cols-3">
        {/* Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          {/* Location card */}
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-stone-500">
              <PinIcon className="h-4 w-4 text-brand-600" /> {L.location}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-700">{fullAddress}</p>
            {listing.latitude && listing.longitude && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary mt-4 w-full text-sm"
              >
                <RouteIcon className="h-4 w-4" /> {L.getDirections}
              </a>
            )}
          </div>

          {/* Hours card */}
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-stone-500">
              <ClockIcon className="h-4 w-4 text-brand-600" /> {L.hours}
            </h2>
            {hours.length > 0 ? (
              <>
                <div className={`mt-3 flex items-center gap-2 text-sm font-medium ${isOpenToday ? "text-emerald-700" : "text-red-700"}`}>
                  <span className={`h-2 w-2 rounded-full ${isOpenToday ? "bg-emerald-500" : "bg-red-500"}`} />
                  {isOpenToday ? L.openToday : L.closedToday}
                  {isOpenToday && todayHours?.openTime && (
                    <span className="text-stone-500">{todayHours.openTime}–{todayHours.closeTime}</span>
                  )}
                </div>
                <div className="mt-3 border-t border-stone-100 pt-3">
                  <table className="w-full text-sm">
                    <tbody>
                      {hours.map((h) => (
                        <tr key={h.id} className={h.dayOfWeek === today ? "font-semibold text-ink" : "text-stone-600"}>
                          <th scope="row" className="py-1.5 pr-3 text-left font-inherit">
                            {DAYS_OF_WEEK[h.dayOfWeek]}
                          </th>
                          <td className="py-1.5 text-right">
                            {h.isClosed || !h.openTime || !h.closeTime ? (
                              <span className="text-red-600">{t("listing.closed")}</span>
                            ) : (
                              h.openTime + "–" + h.closeTime
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-stone-500">{L.hoursNotAvailable}</p>
            )}
          </div>

          {/* Contact card */}
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-stone-500">
              <PhoneIcon className="h-4 w-4 text-brand-600" /> {L.contact}
            </h2>
            <ul className="mt-3 space-y-3 text-sm">
              {listing.phone && (
                <li>
                  <span className="block text-xs font-medium uppercase text-stone-400">{L.phone}</span>
                  <a href={`tel:${listing.phone.replace(/\s/g, "")}`} className="font-medium text-brand-700 hover:underline">
                    {listing.phone}
                  </a>
                </li>
              )}
              {listing.email && (
                <li>
                  <span className="block text-xs font-medium uppercase text-stone-400">{L.email}</span>
                  <a href={`mailto:${listing.email}`} className="break-all font-medium text-brand-700 hover:underline">
                    {listing.email}
                  </a>
                </li>
              )}
              {listing.website && (
                <li>
                  <span className="block text-xs font-medium uppercase text-stone-400">{L.website}</span>
                  <a href={listing.website} target="_blank" rel="noopener noreferrer nofollow" className="break-all font-medium text-brand-700 hover:underline">
                    {listing.website.replace(/^https?:\/\//, "")}
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Amenities from attributes */}
          {attributes.filter((a) => !["Google Rating", "Services", "Status", "place_id", "media_validation"].includes(a.key) && !a.key.startsWith("keywords_")).length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">
                {isDe ? "Ausstattung" : "Amenities"}
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {attributes
                  .filter((a) => !["Google Rating", "Services", "Status", "place_id", "media_validation"].includes(a.key) && !a.key.startsWith("keywords_"))
                  .slice(0, 6)
                  .map((attr) => (
                    <li key={attr.id} className="flex items-center gap-2 text-stone-700">
                      <CheckIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                      {attr.value.length > 40 ? attr.value.slice(0, 40) + "…" : attr.value}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Main content column */}
        <div className="space-y-8 lg:col-span-2">
          {/* Citable quick facts block (GEO: 134-167 words, front-loaded for AI citation) */}
          <section className="card p-6 listing-quick-facts">
            <h2 className="font-display text-xl font-bold">{isDe ? "Kurzübersicht" : "Quick Facts"}</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-700">
              {isDe
                ? `${listing.name} ist${listing.categorySlugs.length > 0 ? ` ein ${listing.categorySlugs.map(c => c.name).join(" und ")}` : ""}${locationText ? ` in ${locationText}` : ""}${listing.country ? `, ${listing.country}` : ""}. ` +
                  (listing.shortDescription ? `${listing.shortDescription} ` : "") +
                  (listing.phone ? `Telefon: ${listing.phone}. ` : "") +
                  (listing.email ? `E-Mail: ${listing.email}. ` : "") +
                  (listing.address ? `Adresse: ${fullAddress}. ` : "") +
                  (rating !== null ? `Bewertung: ${rating.toFixed(1)} von 5 basierend auf ${ratingCount} Google-Bewertungen. ` : "") +
                  (hours.length > 0 && isOpenToday ? `Heute geöffnet${todayHours?.openTime ? ` von ${todayHours.openTime} bis ${todayHours.closeTime}` : ""}. ` : hours.length > 0 ? `Heute geschlossen. ` : "") +
                  (listing.website ? `Website: ${listing.website.replace(/^https?:\/\//, "")}` : "")
                : `${listing.name} is${listing.categorySlugs.length > 0 ? ` a ${listing.categorySlugs.map(c => c.name).join(" and ")}` : ""}${locationText ? ` located in ${locationText}` : ""}${listing.country ? `, ${listing.country}` : ""}. ` +
                  (listing.shortDescription ? `${listing.shortDescription} ` : "") +
                  (listing.phone ? `Phone: ${listing.phone}. ` : "") +
                  (listing.email ? `Email: ${listing.email}. ` : "") +
                  (listing.address ? `Address: ${fullAddress}. ` : "") +
                  (rating !== null ? `Rating: ${rating.toFixed(1)} out of 5 based on ${ratingCount} Google reviews. ` : "") +
                  (hours.length > 0 && isOpenToday ? `Open today${todayHours?.openTime ? ` from ${todayHours.openTime} to ${todayHours.closeTime}` : ""}. ` : hours.length > 0 ? `Closed today. ` : "") +
                  (listing.website ? `Website: ${listing.website.replace(/^https?:\/\//, "")}` : "")
              }
            </p>
            {/* Last updated freshness signal (E-E-A-T) */}
            <p className="mt-2 text-xs text-stone-400">
              {isDe
                ? `Letzte Aktualisierung: ${new Intl.DateTimeFormat("de-DE", { dateStyle: "long" }).format(listing.updatedAt)}`
                : `Last updated: ${new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(listing.updatedAt)}`
              }
            </p>
          </section>

          {/* Highlights from AI */}
          {highlights.length > 0 && (
            <section className="card p-6">
              <h2 className="font-display text-xl font-bold">{L.highlightsTitle}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-lg bg-brand-50/60 p-3.5 text-sm text-stone-700">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Services */}
          {services.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold">{L.services}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {services.map((service) => (
                  <div
                    key={service}
                    className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <PawIcon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-medium text-ink">{service}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Full description */}
          {listing.description && (
            <section className="card p-6">
              <h2 className="font-display text-xl font-bold">{L.description}</h2>
              {listing.descriptionLocale !== locale && (
                <div className="mt-3">
                  <FallbackNotice t={t} />
                </div>
              )}
              <div
                className="prose-site mt-4"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(listing.description) }}
              />
            </section>
          )}

          {/* Fallback: basic info when no AI content and no description */}
          {!listing.description && highlights.length === 0 && services.length === 0 && (
            <section className="card p-6">
              <h2 className="font-display text-xl font-bold">{L.about}</h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                {isDe
                  ? `${listing.name} ist ein ${listing.categorySlugs.map(c => c.name).join(", ") || "Tierheim"}${locationText ? ` in ${locationText}` : ""}. Kontaktieren Sie ${listing.name} direkt für weitere Informationen zu verfügbaren Hunden, Vermittlungsprozessen und Besuchsmöglichkeiten.`
                  : `${listing.name} is a ${listing.categorySlugs.map(c => c.name).join(", ") || "dog day care center"}${locationText ? ` located in ${locationText}` : ""}. Contact ${listing.name} directly for information about services, availability, and pricing.`
                }
              </p>
              {(listing.phone || listing.email) && (
                <p className="mt-3 text-sm text-stone-600">
                  {isDe
                    ? "Nutzen Sie die Kontaktmöglichkeiten oben, um mehr zu erfahren."
                    : "Use the contact options above to learn more."
                  }
                </p>
              )}
            </section>
          )}

          {/* FAQ from AI */}
          {faq.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold">{L.faqTitle}</h2>
              <div className="mt-4 space-y-3">
                {faq.map((item, i) => (
                  <details key={i} className="card group p-5 open:border-brand-200">
                    <summary className="cursor-pointer list-none font-semibold text-ink [&::-webkit-details-marker]:hidden">
                      <span className="flex items-center justify-between gap-3">
                        {item.question}
                        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </span>
                    </summary>
                    <p className="mt-3 border-t border-stone-100 pt-3 text-sm leading-relaxed text-stone-600">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Similar places */}
          {related.length > 0 && (
            <section className="border-t border-stone-200 pt-8">
              <div className="flex items-end justify-between">
                <h2 className="font-display text-xl font-bold">{L.similar}</h2>
                <Link href={`/${locale}/directory`} className="text-sm font-semibold text-brand-700 hover:text-brand-800">
                  {t("home.viewAll")} →
                </Link>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((rel) => (
                  <ListingCard key={rel.id} listing={rel} locale={locale} t={t} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
