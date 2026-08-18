import type { Metadata } from "next";
import "@/app/globals.css";
import { fontInter } from "@/lib/fonts";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: "Admin · House of Dogs",
    robots: { index: false, follow: false },
    icons: {
      icon: settings.site_favicon ? "/api/favicon" : "/favicon.svg",
    },
  };
}

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${fontInter.variable} font-sans bg-stone-100 text-ink`}>
        {children}
      </body>
    </html>
  );
}
