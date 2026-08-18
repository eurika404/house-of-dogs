import Link from "next/link";
import Image from "next/image";
import { LogoEar } from "@/components/public/PawIcon";
import type { Translator } from "@/lib/i18n/dictionaries";

export function SiteFooter({
  locale,
  locales,
  siteName,
  logo,
  t,
}: {
  locale: string;
  locales: { code: string; nativeName: string }[];
  siteName: string;
  logo?: string;
  t: Translator;
}) {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white">
      <div className="container-site grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            {logo ? (
              <Image src={logo} alt={siteName} width={176} height={36} className="h-9 w-auto max-w-44 object-contain" />
            ) : (
              <>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <LogoEar className="h-5 w-5" />
                </span>
                <span className="font-display text-lg font-bold">{siteName}</span>
              </>
            )}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            {t("footer.tagline")}
          </p>
        </div>

        <nav aria-label={t("footer.explore")}>
          <h2 className="text-sm font-semibold text-ink">{t("footer.explore")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            <li><Link className="hover:text-brand-700" href={`/${locale}/directory`}>{t("nav.directory")}</Link></li>
            <li><Link className="hover:text-brand-700" href={`/${locale}/articles`}>{t("nav.articles")}</Link></li>
            <li><Link className="hover:text-brand-700" href={`/${locale}/about`}>{t("nav.about")}</Link></li>
            <li><Link className="hover:text-brand-700" href={`/${locale}/contact`}>{t("nav.contact")}</Link></li>
          </ul>
        </nav>

        <nav aria-label={t("footer.legal")}>
          <h2 className="text-sm font-semibold text-ink">{t("footer.legal")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            <li><Link className="hover:text-brand-700" href={`/${locale}/privacy`}>{t("footer.privacy")}</Link></li>
            <li><Link className="hover:text-brand-700" href={`/${locale}/terms`}>{t("footer.terms")}</Link></li>
            <li><Link className="hover:text-brand-700" href={`/${locale}/disclaimer`}>{t("footer.disclaimer")}</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-ink">{t("common.language")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            {locales.map((loc) => (
              <li key={loc.code}>
                <Link className="hover:text-brand-700" href={`/${loc.code}`} hrefLang={loc.code}>
                  {loc.nativeName}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-100 py-5">
        <p className="container-site text-xs text-stone-500">
          © {new Date().getFullYear()} {siteName} · {t("footer.disclaimer")}: listings are provided for informational purposes.
        </p>
      </div>
    </footer>
  );
}
