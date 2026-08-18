import Link from "next/link";
import type { Translator } from "@/lib/i18n/dictionaries";

export function Pagination({
  page,
  pages,
  basePath,
  params,
  t,
}: {
  page: number;
  pages: number;
  basePath: string;
  params: Record<string, string | undefined>;
  t: Translator;
}) {
  if (pages <= 1) return null;

  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v && k !== "page") sp.set(k, v);
    }
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const windowStart = Math.max(1, page - 2);
  const windowEnd = Math.min(pages, windowStart + 4);
  const numbers: number[] = [];
  for (let i = windowStart; i <= windowEnd; i++) numbers.push(i);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      {page > 1 && (
        <Link href={href(page - 1)} className="btn-secondary">
          ← {t("pagination.previous")}
        </Link>
      )}
      {windowStart > 1 && (
        <>
          <Link href={href(1)} className="btn-ghost px-3.5">1</Link>
          {windowStart > 2 && <span className="px-1 text-stone-400">…</span>}
        </>
      )}
      {numbers.map((n) => (
        <Link
          key={n}
          href={href(n)}
          aria-current={n === page ? "page" : undefined}
          className={
            n === page
              ? "btn bg-brand-600 text-white"
              : "btn-ghost px-3.5"
          }
        >
          {n}
        </Link>
      ))}
      {windowEnd < pages && (
        <>
          {windowEnd < pages - 1 && <span className="px-1 text-stone-400">…</span>}
          <Link href={href(pages)} className="btn-ghost px-3.5">{pages}</Link>
        </>
      )}
      {page < pages && (
        <Link href={href(page + 1)} className="btn-secondary">
          {t("pagination.next")} →
        </Link>
      )}
    </nav>
  );
}
