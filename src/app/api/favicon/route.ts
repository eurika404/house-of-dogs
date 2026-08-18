import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// ISR: revalidate every hour (favicon rarely changes)
export const revalidate = 3600;

/**
 * Serves the site favicon from the database (uploaded via Settings).
 * Falls back to the static /favicon.svg when no upload exists.
 */
export async function GET() {
  const setting = await prisma.siteSetting.findUnique({
    where: { key_locale: { key: "site_favicon", locale: "" } },
  });

  if (setting?.value?.startsWith("data:")) {
    const [header, base64] = setting.value.split(",");
    const mime = header.match(/data:([^;]+)/)?.[1] ?? "image/png";
    const buffer = Buffer.from(base64, "base64");
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  }

  // Fallback: redirect to the static SVG favicon
  return NextResponse.redirect(new URL("/favicon.svg", process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"));
}
