import Link from "next/link";
import Image from "next/image";
import { LanguageSwitcher } from "@/components/public/LanguageSwitcher";
import { MobileNav } from "@/components/public/MobileNav";
import { LogoEar } from "@/components/public/PawIcon";
import type { Translator } from "@/lib/i18n/dictionaries";

export function SiteHeader({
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
  const links = [
    { href: `/${locale}`, label: t("nav.home"), key: "nav.home" as const },
    { href: `/${locale}/directory`, label: t("nav.directory"), key: "nav.directory" as const },
    { href: `/${locale}/articles`, label: t("nav.articles"), key: "nav.articles" as const },
    { href: `/${locale}/about`, label: t("nav.about"), key: "nav.about" as const },
    { href: `/${locale}/contact`, label: t("nav.contact"), key: "nav.contact" as const },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur">
      <div className="container-site relative flex h-16 items-center justify-between gap-4">
        <Link href={`/${locale}`} className="flex items-center gap-2.5">
          {logo ? (
            <Image src={logo} alt={siteName} width={208} height={40} className="h-10 w-auto max-w-52 object-contain" priority />
          ) : (
            <>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <LogoEar className="h-6 w-6" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
                {siteName}
              </span>
            </>
          )}
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitcher
            locales={locales}
            current={locale}
            label={t("common.language")}
          />
          <MobileNav links={links} menuLabel={t("nav.menu")} />
        </div>
      </div>
    </header>
  );
}
