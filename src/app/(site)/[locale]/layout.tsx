import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/app/globals.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { fontFraunces, fontInter } from "@/lib/fonts";
import { getEnabledLocales, resolveLocale, promoteDueScheduled } from "@/lib/content";
import { createTranslator } from "@/lib/i18n/dictionaries";
import { getSettings } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";

// ISR: revalidate public pages every 5 minutes
export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const settings = await getSettings();
  return {
    ...(await buildMetadata({ locale, path: `/${locale}` })),
    icons: {
      icon: settings.site_favicon ? "/api/favicon" : "/favicon.svg",
    },
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const localeRow = await resolveLocale(locale);
  if (!localeRow) notFound();

  // Lazy scheduler: promote due scheduled content on public traffic.
  await promoteDueScheduled();

  const [locales, settings] = await Promise.all([
    getEnabledLocales(),
    getSettings(locale),
  ]);
  const siteName = settings.site_name ?? "House of Dogs";
  const siteLogoUrl = settings.site_logo ? "/api/site-logo" : undefined;
  const t = createTranslator(locale);

  return (
    <html lang={locale} dir={localeRow.direction === "rtl" ? "rtl" : "ltr"}>
      <body
        className={`${fontInter.variable} ${fontFraunces.variable} font-sans`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader
          locale={locale}
          locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
          siteName={siteName}
          logo={siteLogoUrl}
          t={t}
        />
        <main id="main">{children}</main>
        <SiteFooter
          locale={locale}
          locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
          siteName={siteName}
          logo={siteLogoUrl}
          t={t}
        />
      </body>
    </html>
  );
}
