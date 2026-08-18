import Link from "next/link";

/**
 * Windowed pagination: shows first/last pages, a window around the current
 * page, and ellipsis for gaps. Pattern: « 1 … 4 5 [6] 7 8 … 33 »
 */
export function AdminPagination({
  page,
  pages,
  basePath,
  params,
}: {
  page: number;
  pages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;

  const buildHref = (p: number) => {
    const sp = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v && k !== "page") sp.set(k, v);
      }
    }
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // Build the window of page numbers to display
  const windowSize = 2; // pages on each side of current
  const pagesToShow = new Set<number>();

  // Always show first and last
  pagesToShow.add(1);
  pagesToShow.add(pages);

  // Window around current page
  for (
    let i = Math.max(2, page - windowSize);
    i <= Math.min(pages - 1, page + windowSize);
    i++
  ) {
    pagesToShow.add(i);
  }

  // Build sorted array with ellipsis markers
  const sorted = [...pagesToShow].sort((a, b) => a - b);
  const items: { type: "page" | "ellipsis"; value: number }[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push({ type: "ellipsis", value: sorted[i - 1] + 1 });
    }
    items.push({ type: "page", value: sorted[i] });
  }

  const btnBase =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-sm font-medium transition-colors";

  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-center gap-1">
      {/* Previous */}
      {page > 1 ? (
        <Link href={buildHref(page - 1)} className={`${btnBase} border border-stone-300 bg-white text-stone-700 hover:bg-stone-50`}>
          ‹
        </Link>
      ) : (
        <span className={`${btnBase} cursor-not-allowed border border-stone-200 text-stone-300`}>‹</span>
      )}

      {/* Page numbers */}
      {items.map((item, i) =>
        item.type === "ellipsis" ? (
          <span key={`e${i}`} className={`${btnBase} cursor-default text-stone-400`}>
            …
          </span>
        ) : item.value === page ? (
          <span
            key={item.value}
            aria-current="page"
            className={`${btnBase} bg-brand-600 text-white shadow-sm`}
          >
            {item.value}
          </span>
        ) : (
          <Link
            key={item.value}
            href={buildHref(item.value)}
            className={`${btnBase} border border-stone-300 bg-white text-stone-700 hover:bg-stone-50`}
          >
            {item.value}
          </Link>
        ),
      )}

      {/* Next */}
      {page < pages ? (
        <Link href={buildHref(page + 1)} className={`${btnBase} border border-stone-300 bg-white text-stone-700 hover:bg-stone-50`}>
          ›
        </Link>
      ) : (
        <span className={`${btnBase} cursor-not-allowed border border-stone-200 text-stone-300`}>›</span>
      )}
    </nav>
  );
}
