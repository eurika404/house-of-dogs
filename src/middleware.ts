import { NextRequest, NextResponse } from "next/server";

const RESERVED = new Set([
  "admin",
  "api",
  "sitemap.xml",
  "robots.txt",
  "favicon.ico",
  "favicon.svg",
  "icon.svg",
  "uploads",
  "assets",
]);

const LOCALE_RE = /^[a-z]{2,3}(-[a-zA-Z0-9]{2,8})?$/;

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const seg = pathname.split("/")[1] ?? "";

  // Root -> default locale
  if (!seg) {
    const url = req.nextUrl.clone();
    url.pathname = `/${process.env.DEFAULT_LOCALE ?? "en"}`;
    return NextResponse.redirect(url, 301);
  }

  // Reserved prefixes, static files, and plausible locale segments pass through.
  const hasExtension = /\.[a-zA-Z0-9]+$/.test(pathname);
  if (RESERVED.has(seg) || hasExtension || LOCALE_RE.test(seg)) {
    return NextResponse.next();
  }

  // Everything else gets the default locale prefix, e.g. /foo -> /en/foo
  const url = req.nextUrl.clone();
  url.pathname = `/${process.env.DEFAULT_LOCALE ?? "en"}${pathname}`;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|_next/dev).*)"],
};
