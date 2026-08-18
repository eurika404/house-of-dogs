"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GlobeIcon } from "@/components/public/PawIcon";

export function LanguageSwitcher({
  locales,
  current,
  label,
}: {
  locales: { code: string; nativeName: string }[];
  current: string;
  label: string;
}) {
  const pathname = usePathname() ?? "/";

  const swap = (code: string) => {
    const parts = pathname.split("/");
    parts[1] = code;
    return parts.join("/") || `/${code}`;
  };

  return (
    <details className="group relative">
      <summary
        className="btn-ghost min-h-11 cursor-pointer list-none gap-1.5 text-sm [&::-webkit-details-marker]:hidden"
        aria-label={label}
      >
        <GlobeIcon className="h-4 w-4" />
        <span className="font-semibold tracking-wide">{current.toUpperCase()}</span>
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-44 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg">
        {locales.map((loc) => (
          <Link
            key={loc.code}
            href={swap(loc.code)}
            hrefLang={loc.code}
            className={`flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-stone-50 ${
              loc.code === current ? "font-semibold text-brand-700" : "text-stone-700"
            }`}
          >
            {loc.nativeName}
            {loc.code === current && <span aria-hidden="true">✓</span>}
          </Link>
        ))}
      </div>
    </details>
  );
}
