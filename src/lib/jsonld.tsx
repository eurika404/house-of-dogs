import { siteUrl } from "@/lib/seo";

export type JsonLdObject = Record<string, unknown>;

export function organizationJsonLd(siteName: string, tagline?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl(),
    description: tagline,
    logo: `${siteUrl()}/logo.svg`,
  };
}

export function animalShelterJsonLd(input: {
  name: string;
  description?: string | null;
  address?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  image?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  url: string;
  verified?: boolean;
  hours?: { dayOfWeek: number; openTime: string | null; closeTime: string | null; isClosed: boolean }[];
  rating?: number | null;
  ratingCount?: number;
}) {
  const SCHEMA_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const address: JsonLdObject = {
    "@type": "PostalAddress",
    addressCountry: input.country || "DE",
  };
  if (input.address) address.streetAddress = input.address;
  if (input.city) {
    address.addressLocality = input.city;
    address.addressRegion = input.region ?? undefined;
  }
  return {
    "@context": "https://schema.org",
    "@type": "AnimalShelter",
    name: input.name,
    description: input.description ?? undefined,
    url: input.url,
    image: input.image ?? undefined,
    telephone: input.phone ?? undefined,
    email: input.email ?? undefined,
    sameAs: input.website ?? undefined,
    address,
    ...(input.latitude && input.longitude
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: input.latitude,
            longitude: input.longitude,
          },
        }
      : {}),
    ...(input.hours && input.hours.length > 0
      ? {
          openingHoursSpecification: input.hours
            .filter((h) => !h.isClosed && h.openTime && h.closeTime)
            .map((h) => ({
              "@type": "OpeningHoursSpecification",
              dayOfWeek: SCHEMA_DAYS[h.dayOfWeek],
              opens: h.openTime,
              closes: h.closeTime,
            })),
        }
      : {}),
    ...(input.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: input.rating,
            reviewCount: input.ratingCount ?? 0,
            bestRating: 5,
          },
        }
      : {}),
  };
}

export function articleJsonLd(input: {
  title: string;
  description?: string | null;
  url: string;
  publishedAt?: Date | null;
  updatedAt?: Date;
  image?: string | null;
  siteName: string;
  authorName?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description ?? undefined,
    url: input.url,
    mainEntityOfPage: input.url,
    datePublished: input.publishedAt?.toISOString(),
    dateModified: (input.updatedAt ?? input.publishedAt)?.toISOString(),
    image: input.image ?? undefined,
    author: {
      "@type": "Organization",
      name: input.authorName || input.siteName,
    },
    publisher: {
      "@type": "Organization",
      name: input.siteName,
      logo: { "@type": "ImageObject", url: `${siteUrl()}/logo.svg` },
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function websiteJsonLd(siteName: string, siteUrlStr: string, locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: siteUrlStr,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrlStr}/${locale}/directory?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function speakableJsonLd(selectors: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    speakable: selectors.map((css) => ({ "@type": "SpeakableSpecification", cssSelector: css })),
  };
}

export function JsonLd({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
