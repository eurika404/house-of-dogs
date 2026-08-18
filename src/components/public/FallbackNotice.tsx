import type { Translator } from "@/lib/i18n/dictionaries";

export function FallbackNotice({ t }: { t: Translator }) {
  return (
    <aside
      role="note"
      className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
    >
      <svg viewBox="0 0 24 24" className="mt-0.5 h-4.5 w-4.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4M12 16h.01" />
      </svg>
      <p>{t("fallback.notice")}</p>
    </aside>
  );
}
