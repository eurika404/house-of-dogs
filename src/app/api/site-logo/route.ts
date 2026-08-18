import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// ISR: revalidate every hour (logo rarely changes)
export const revalidate = 3600;

/**
 * Serves the uploaded site logo from the database.
 * Returns 404 when no logo has been uploaded (callers fall back to the default).
 */
export async function GET() {
  const setting = await prisma.siteSetting.findUnique({
    where: { key_locale: { key: "site_logo", locale: "" } },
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

  return new NextResponse("Not found", { status: 404 });
}
