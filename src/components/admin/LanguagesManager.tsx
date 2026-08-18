"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addLocale, setLocaleEnabled, translateMissingContent } from "@/lib/actions/languages";

export type LanguageRow = {
  code: string;
  name: string;
  nativeName: string;
  enabled: boolean;
  isDefault: boolean;
  missing: { articles: number; pages: number; listings: number };
};

export function LanguagesManager({
  locales,
  canTranslate,
}: {
  locales: LanguageRow[];
  canTranslate: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [newCode, setNewCode] = useState("");

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) {
    startTransition(async () => {
      const result = await fn();
      setMessage(
        result.ok
          ? { kind: "ok", text: okText }
          : { kind: "error", text: result.error ?? "Something went wrong." },
      );
      router.refresh();
    });
  }

  const translatable = locales.filter((l) => l.enabled && !l.isDefault);

  return (
    <div>
      {message && (
        <p
          role="status"
          className={`mb-4 rounded-lg px-3.5 py-2.5 text-sm ${
            message.kind === "ok"
              ? "bg-emerald-50 text-emerald-800"
              : message.kind === "error"
                ? "bg-red-50 text-red-800"
                : "bg-sky-50 text-sky-800"
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="card divide-y divide-stone-100">
        {locales.map((locale) => {
          const missingTotal =
            locale.missing.articles + locale.missing.pages + locale.missing.listings;
          return (
            <div key={locale.code} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-44">
                <p className="font-semibold">
                  {locale.nativeName}{" "}
                  <span className="font-normal text-stone-400">({locale.code})</span>
                </p>
                <p className="text-xs text-stone-500">{locale.name}</p>
              </div>

              {locale.isDefault ? (
                <span className="badge bg-brand-100 text-brand-800">Default · always on</span>
              ) : (
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-brand-600"
                    checked={locale.enabled}
                    disabled={pending}
                    onChange={(e) =>
                      run(
                        () => setLocaleEnabled({ code: locale.code, enabled: e.target.checked }),
                        e.target.checked
                          ? `${locale.nativeName} enabled — public routes are now live.`
                          : `${locale.nativeName} disabled.`,
                      )
                    }
                  />
                  Enabled
                </label>
              )}

              {locale.enabled && !locale.isDefault && (
                <span className={`text-sm ${missingTotal ? "text-amber-700" : "text-emerald-700"}`}>
                  {missingTotal === 0
                    ? "Translations complete ✓"
                    : `Missing: ${locale.missing.articles} articles · ${locale.missing.pages} pages · ${locale.missing.listings} shelters`}
                </span>
              )}

              {canTranslate && locale.enabled && !locale.isDefault && missingTotal > 0 && (
                <button
                  type="button"
                  disabled={pending}
                  className="btn-secondary ml-auto text-sm"
                  onClick={() =>
                    run(
                      () => translateMissingContent({ locales: [locale.code] }),
                      `AI translation job for ${locale.nativeName} started — drafts will appear in the editors.`,
                    )
                  }
                >
                  AI translate missing content
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="card mt-6 p-5">
        <h2 className="font-semibold">Add a language</h2>
        <p className="mt-1 text-xs text-stone-500">
          Known presets: de, fr, es, it, nl, pl, tr, ru — or enter any BCP-47 code.
          After enabling, use “AI translate missing content” to generate drafts from English.
        </p>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCode.trim()) return;
            run(() => addLocale({ code: newCode.trim() }), `Language ${newCode} added and enabled.`);
            setNewCode("");
          }}
        >
          <input
            className="input w-48"
            placeholder="e.g. fr"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            aria-label="Locale code"
          />
          <button type="submit" disabled={pending} className="btn-secondary">
            Add language
          </button>
        </form>
      </div>

      {canTranslate && translatable.length > 1 && (
        <div className="card mt-6 flex flex-wrap items-center gap-3 p-5">
          <div>
            <h2 className="font-semibold">Translate everything</h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Generate AI draft translations for all missing content in every enabled language.
            </p>
          </div>
          <button
            type="button"
            disabled={pending}
            className="btn-primary ml-auto text-sm"
            onClick={() =>
              run(
                () => translateMissingContent({ locales: translatable.map((l) => l.code) }),
                "AI translation jobs started for all enabled languages.",
              )
            }
          >
            AI translate all languages
          </button>
        </div>
      )}
    </div>
  );
}
