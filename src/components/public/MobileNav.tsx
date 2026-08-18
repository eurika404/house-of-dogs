"use client";

import Link from "next/link";
import { useState } from "react";
import type { DictKey } from "@/lib/i18n/dictionaries";

export function MobileNav({
  links,
  menuLabel,
}: {
  links: { href: string; label: string; key: DictKey }[];
  menuLabel: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={menuLabel}
        className="btn-ghost px-2.5"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          {open ? (
            <path d="M18 6 6 18M6 6l12 12" />
          ) : (
            <path d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-full border-b border-stone-200 bg-white px-4 py-3 shadow-lg">
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
