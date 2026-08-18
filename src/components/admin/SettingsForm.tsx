"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  removeSiteAsset,
  saveAiKeys,
  saveGeneralSettings,
  setAiProvider,
  uploadSiteAsset,
} from "@/lib/actions/settings";

type ProviderRow = {
  name: string;
  configured: boolean;
  model: string;
  dbKeySet: boolean;
  envKeySet: boolean;
};

export function SettingsForm({
  initial,
  localizedInitial,
  enabledLocales,
  aiProviders,
  currentAiProvider,
  dbKeys,
  hasLogo = false,
  hasFavicon = false,
}: {
  initial: Record<string, string>;
  localizedInitial: Record<string, Record<string, string>>;
  enabledLocales: { code: string; nativeName: string }[];
  aiProviders: ProviderRow[];
  currentAiProvider: string;
  dbKeys: Record<string, string>;
  hasLogo?: boolean;
  hasFavicon?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // General settings
  const [siteName, setSiteName] = useState(initial.site_name ?? "");
  const [tagline, setTagline] = useState(initial.tagline ?? "");
  const [metaDescription, setMetaDescription] = useState(initial.meta_description ?? "");
  const [heroByLocale, setHeroByLocale] = useState(
    Object.fromEntries(
      enabledLocales.map((l) => [
        l.code,
        {
          title: localizedInitial.hero_title?.[l.code] ?? "",
          subtitle: localizedInitial.hero_subtitle?.[l.code] ?? "",
        },
      ]),
    ),
  );
  const [autoTranslate, setAutoTranslate] = useState(
    (initial.auto_translate_on_publish ?? "true") === "true",
  );
  const [autoPublishTranslations, setAutoPublishTranslations] = useState(
    initial.auto_publish_translations === "true",
  );
  const [provider, setProvider] = useState(currentAiProvider);

  // AI keys state (local edits, saved separately)
  const [keys, setKeys] = useState<Record<string, string>>(() => ({
    ai_key_gemini: dbKeys.ai_key_gemini ?? "",
    ai_key_openai: dbKeys.ai_key_openai ?? "",
    ai_key_deepseek: dbKeys.ai_key_deepseek ?? "",
    ai_key_mimo: dbKeys.ai_key_mimo ?? "",
    ai_key_custom: dbKeys.ai_key_custom ?? "",
    ai_mimo_base_url: dbKeys.ai_mimo_base_url ?? "",
    ai_custom_base_url: dbKeys.ai_custom_base_url ?? "",
    ai_model_gemini: dbKeys.ai_model_gemini ?? "",
    ai_model_openai: dbKeys.ai_model_openai ?? "",
    ai_model_deepseek: dbKeys.ai_model_deepseek ?? "",
    ai_model_mimo: dbKeys.ai_model_mimo ?? "",
    ai_custom_model: dbKeys.ai_custom_model ?? "",
  }));
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [keysDirty, setKeysDirty] = useState(false);
  const [keysMessage, setKeysMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Branding (logo / favicon) — images served via /api/site-logo and /api/site-favicon
  const logoRef = useRef<HTMLInputElement>(null);
  const faviconRef = useRef<HTMLInputElement>(null);
  const [logoUploaded, setLogoUploaded] = useState(hasLogo);
  const [faviconUploaded, setFaviconUploaded] = useState(hasFavicon);
  const [assetVersion, setAssetVersion] = useState(0); // bump to force img reload
  const [brandingMessage, setBrandingMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  function handleAssetUpload(
    type: "logo" | "favicon",
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBrandingMessage(null);

    if (file.size > 1024 * 1024) {
      setBrandingMessage({ kind: "error", text: `File too large (${Math.round(file.size / 1024)} KB). Max 1 MB.` });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      startTransition(async () => {
        const result = await uploadSiteAsset({
          type,
          dataUrl,
          mimeType: file.type,
        });
        if (result.ok) {
          if (type === "logo") setLogoUploaded(true);
          else setFaviconUploaded(true);
          setAssetVersion((v) => v + 1);
          setBrandingMessage({ kind: "ok", text: `${type === "logo" ? "Logo" : "Favicon"} updated — refresh the site to see it.` });
          router.refresh();
        } else {
          setBrandingMessage({ kind: "error", text: result.error ?? "Upload failed." });
        }
      });
    };
    reader.readAsDataURL(file);
  }

  function handleAssetRemove(type: "logo" | "favicon") {
    startTransition(async () => {
      const result = await removeSiteAsset({ type });
      if (result.ok) {
        if (type === "logo") setLogoUploaded(false);
        else setFaviconUploaded(false);
        setAssetVersion((v) => v + 1);
        setBrandingMessage({ kind: "ok", text: `${type === "logo" ? "Logo" : "Favicon"} removed — using default.` });
        router.refresh();
      }
    });
  }

  function setKey(field: string, value: string) {
    setKeys((prev) => ({ ...prev, [field]: value }));
    setKeysDirty(true);
  }

  function toggleShow(field: string) {
    setShowKeys((prev) => ({ ...prev, [field]: !prev[field] }));
  }

  function mask(value: string): string {
    if (!value) return "";
    if (value.length <= 8) return "••••••••";
    return value.slice(0, 4) + "••••" + value.slice(-4);
  }

  // Save general settings (site identity, hero, AI behavior)
  function saveGeneral() {
    startTransition(async () => {
      const result = await saveGeneralSettings({
        values: {
          site_name: siteName,
          tagline,
          meta_description: metaDescription,
          auto_translate_on_publish: String(autoTranslate),
          auto_publish_translations: String(autoPublishTranslations),
        },
        localizedValues: {
          hero_title: Object.fromEntries(
            enabledLocales.map((l) => [l.code, heroByLocale[l.code]?.title ?? ""]),
          ),
          hero_subtitle: Object.fromEntries(
            enabledLocales.map((l) => [l.code, heroByLocale[l.code]?.subtitle ?? ""]),
          ),
        },
      });
      if (result.ok) {
        if (provider !== currentAiProvider) {
          await setAiProvider({ provider });
        }
        setMessage({ kind: "ok", text: "Settings saved." });
        router.refresh();
      } else {
        setMessage({ kind: "error", text: result.error ?? "Could not save." });
      }
    });
  }

  // Save AI keys
  function saveKeys() {
    startTransition(async () => {
      setKeysMessage(null);
      const result = await saveAiKeys({ keys });
      if (result.ok) {
        setKeysDirty(false);
        setKeysMessage({ kind: "ok", text: "API keys saved. They take effect immediately." });
        router.refresh();
      } else {
        setKeysMessage({ kind: "error", text: result.error ?? "Could not save keys." });
      }
    });
  }

  const PROVIDER_META: Record<string, { keyField: string; modelField?: string; baseField?: string; defaultModel?: string; defaultBase?: string; docs?: string }> = {
    gemini:   { keyField: "ai_key_gemini",   modelField: "ai_model_gemini",   defaultModel: "gemini-2.0-flash", docs: "https://aistudio.google.com/app/apikey" },
    openai:   { keyField: "ai_key_openai",   modelField: "ai_model_openai",   defaultModel: "gpt-4o-mini",      docs: "https://platform.openai.com/api-keys" },
    deepseek: { keyField: "ai_key_deepseek", modelField: "ai_model_deepseek", defaultModel: "deepseek-chat",    docs: "https://platform.deepseek.com/api_keys" },
    mimo:     { keyField: "ai_key_mimo",     modelField: "ai_model_mimo",     baseField: "ai_mimo_base_url",    defaultModel: "MiMo-7B-RL", defaultBase: "https://api.siliconflow.cn/v1", docs: "https://cloud.siliconflow.cn" },
    custom:   { keyField: "ai_key_custom",   modelField: "ai_custom_model",   baseField: "ai_custom_base_url",  docs: "https://platform.openai.com/docs" },
  };

  return (
    <div className="max-w-3xl space-y-6">
      {message && (
        <p
          role="status"
          className={`rounded-lg px-3.5 py-2.5 text-sm ${
            message.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </p>
      )}

      {/* ---- Branding (Logo & Favicon) ---- */}
      <section className="card space-y-5 p-5">
        <div>
          <h2 className="font-semibold">Branding</h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Upload your logo and favicon. PNG, JPG, SVG, ICO, or WebP — max 1 MB each.
          </p>
        </div>

        {brandingMessage && (
          <p
            role="status"
            className={`rounded-lg px-3.5 py-2.5 text-sm ${
              brandingMessage.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
            }`}
          >
            {brandingMessage.text}
          </p>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Logo upload */}
          <div className="rounded-lg border border-stone-200 p-4">
            <p className="mb-3 text-sm font-semibold">Site Logo</p>
            <div className="flex items-center gap-4">
              <div className="flex h-16 min-w-48 max-w-64 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-white px-3">
                {logoUploaded ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/site-logo?v=${assetVersion}`} alt="Site logo" className="max-h-12 w-auto object-contain" />
                ) : (
                  <span className="text-xs text-stone-400">No logo uploaded</span>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  ref={logoRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => handleAssetUpload("logo", e)}
                />
                <button
                  type="button"
                  className="btn-secondary w-full text-sm"
                  disabled={pending}
                  onClick={() => logoRef.current?.click()}
                >
                  {pending ? "Uploading…" : logoUploaded ? "Replace logo" : "Upload logo"}
                </button>
                {logoUploaded && (
                  <button
                    type="button"
                    className="btn-ghost w-full text-xs text-red-700"
                    disabled={pending}
                    onClick={() => handleAssetRemove("logo")}
                  >
                    Remove (use default)
                  </button>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-stone-400">
              Landscape format works best (e.g. 200×60px). Shown in header, footer, and admin panel.
            </p>
          </div>

          {/* Favicon upload */}
          <div className="rounded-lg border border-stone-200 p-4">
            <p className="mb-3 text-sm font-semibold">Favicon</p>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-white">
                {faviconUploaded ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/favicon?v=${assetVersion}`} alt="Favicon" className="h-12 w-12 object-contain" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src="/favicon.svg" alt="Default favicon" className="h-12 w-12" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  ref={faviconRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/x-icon,image/vnd.microsoft.icon,image/webp"
                  className="hidden"
                  onChange={(e) => handleAssetUpload("favicon", e)}
                />
                <button
                  type="button"
                  className="btn-secondary w-full text-sm"
                  disabled={pending}
                  onClick={() => faviconRef.current?.click()}
                >
                  {pending ? "Uploading…" : faviconUploaded ? "Replace favicon" : "Upload favicon"}
                </button>
                {faviconUploaded && (
                  <button
                    type="button"
                    className="btn-ghost w-full text-xs text-red-700"
                    disabled={pending}
                    onClick={() => handleAssetRemove("favicon")}
                  >
                    Remove (use default)
                  </button>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-stone-400">
              Shown in the browser tab and bookmarks. Recommended: 32×32 or 48×48 ICO/PNG, or SVG.
            </p>
          </div>
        </div>
      </section>

      {/* ---- General ---- */}
      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">General</h2>
        <div>
          <label className="label" htmlFor="s-name">Site name</label>
          <input id="s-name" className="input" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="s-tagline">Tagline</label>
          <input id="s-tagline" className="input" value={tagline} onChange={(e) => setTagline(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="s-meta">Default meta description</label>
          <textarea id="s-meta" className="input" rows={2} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
        </div>
      </section>

      {/* ---- Homepage hero ---- */}
      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Homepage hero</h2>
        <p className="text-xs text-stone-500">Per language — leave empty to use the built-in default.</p>
        {enabledLocales.map((l) => (
          <div key={l.code} className="rounded-lg border border-stone-200 p-4">
            <p className="mb-3 text-sm font-semibold">{l.nativeName} ({l.code.toUpperCase()})</p>
            <div className="space-y-3">
              <div>
                <label className="label text-xs">Hero title</label>
                <input
                  className="input text-sm"
                  value={heroByLocale[l.code]?.title ?? ""}
                  onChange={(e) =>
                    setHeroByLocale((prev) => ({ ...prev, [l.code]: { ...prev[l.code], title: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className="label text-xs">Hero subtitle</label>
                <input
                  className="input text-sm"
                  value={heroByLocale[l.code]?.subtitle ?? ""}
                  onChange={(e) =>
                    setHeroByLocale((prev) => ({ ...prev, [l.code]: { ...prev[l.code], subtitle: e.target.value } }))
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ---- AI Provider ---- */}
      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">AI provider</h2>
        <p className="text-xs text-stone-500">
          Choose a provider and enter its API key below. Keys are stored securely in the database
          (encrypted at rest by Supabase). You can also set them via environment variables as a fallback.
        </p>

        {keysMessage && (
          <p
            role="status"
            className={`rounded-lg px-3.5 py-2.5 text-sm ${
              keysMessage.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
            }`}
          >
            {keysMessage.text}
          </p>
        )}

        {/* Provider selector */}
        <div className="space-y-2">
          {aiProviders.map((p) => {
            const meta = PROVIDER_META[p.name];
            const isActive = provider === p.name;
            const dbKey = meta?.keyField ? keys[meta.keyField] : "";
            const hasKey = p.name === "mock" || Boolean(dbKey) || p.envKeySet;

            return (
              <div
                key={p.name}
                className={`overflow-hidden rounded-lg border transition-colors ${
                  isActive ? "border-brand-600 bg-brand-50/50" : "border-stone-200"
                }`}
              >
                {/* Provider radio row */}
                <label className="flex cursor-pointer items-center gap-3 p-3 text-sm">
                  <input
                    type="radio"
                    name="ai-provider"
                    className="h-4 w-4 accent-brand-600"
                    checked={isActive}
                    onChange={() => setProvider(p.name)}
                  />
                  <span className="font-semibold capitalize">{p.name}</span>
                  <span className="text-xs text-stone-400">
                    {meta?.modelField ? (keys[meta.modelField] || p.model) : p.model}
                  </span>
                  {p.name !== "mock" && (
                    <span className={`ml-auto text-xs ${dbKey ? "text-emerald-700" : p.envKeySet ? "text-sky-700" : "text-stone-400"}`}>
                      {dbKey ? "key saved" : p.envKeySet ? "from .env" : "no key"}
                    </span>
                  )}
                </label>

                {/* Expanded config for active provider */}
                {isActive && p.name !== "mock" && meta && (
                  <div className="border-t border-stone-200 bg-white p-4 space-y-3">
                    <div>
                      <label className="label text-xs" htmlFor={`key-${p.name}`}>
                        API key {dbKey ? <span className="text-emerald-600">(saved)</span> : p.envKeySet ? <span className="text-sky-600">(from .env)</span> : ""}
                      </label>
                      <div className="flex gap-2">
                        <input
                          id={`key-${p.name}`}
                          type={showKeys[meta.keyField] ? "text" : "password"}
                          className="input flex-1 font-mono text-sm"
                          value={dbKey}
                          placeholder={p.envKeySet ? mask(process.env?.[`${p.name.toUpperCase()}_API_KEY`] ?? "") : `Enter ${p.name} API key`}
                          onChange={(e) => setKey(meta.keyField, e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn-secondary px-3 text-xs"
                          onClick={() => toggleShow(meta.keyField)}
                        >
                          {showKeys[meta.keyField] ? "Hide" : "Show"}
                        </button>
                      </div>
                      {meta.docs && (
                        <a
                          href={meta.docs}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block text-xs text-brand-700 underline hover:text-brand-800"
                        >
                          Get API key from {p.name} →
                        </a>
                      )}
                    </div>

                    {meta.modelField && (
                      <div>
                        <label className="label text-xs" htmlFor={`model-${p.name}`}>
                          Model <span className="text-stone-400">(default: {meta.defaultModel})</span>
                        </label>
                        <input
                          id={`model-${p.name}`}
                          className="input font-mono text-sm"
                          value={keys[meta.modelField]}
                          placeholder={meta.defaultModel}
                          onChange={(e) => setKey(meta.modelField!, e.target.value)}
                        />
                      </div>
                    )}

                    {meta.baseField && (
                      <div>
                        <label className="label text-xs" htmlFor={`base-${p.name}`}>
                          Base URL {meta.defaultBase && <span className="text-stone-400">(default: {meta.defaultBase})</span>}
                        </label>
                        <input
                          id={`base-${p.name}`}
                          className="input font-mono text-sm"
                          value={keys[meta.baseField]}
                          placeholder={meta.defaultBase ?? "https://api.example.com/v1"}
                          onChange={(e) => setKey(meta.baseField!, e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {keysDirty && (
          <button
            type="button"
            onClick={saveKeys}
            disabled={pending}
            className="btn-primary w-full"
          >
            {pending ? "Saving keys…" : "Save API keys"}
          </button>
        )}
      </section>

      {/* ---- AI Behavior ---- */}
      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">AI behavior</h2>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-brand-600"
            checked={autoTranslate}
            onChange={(e) => setAutoTranslate(e.target.checked)}
          />
          <span>
            <span className="font-medium">Auto-translate on publish</span>
            <span className="block text-xs text-stone-500">
              When you publish English content, AI draft translations are queued for every other enabled language.
            </span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-brand-600"
            checked={autoPublishTranslations}
            onChange={(e) => setAutoPublishTranslations(e.target.checked)}
          />
          <span>
            <span className="font-medium">Auto-publish AI translations</span>
            <span className="block text-xs text-stone-500">
              Off (recommended): translations stay drafts until reviewed. On: translations are published immediately after generation.
            </span>
          </span>
        </label>
      </section>

      <button type="button" onClick={saveGeneral} disabled={pending} className="btn-primary">
        {pending ? "Saving…" : "Save settings"}
      </button>
    </div>
  );
}
