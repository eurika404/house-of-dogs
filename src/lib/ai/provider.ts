import "server-only";
import { prisma } from "@/lib/db";
import { GeminiProvider } from "@/lib/ai/gemini";
import { MockProvider } from "@/lib/ai/mock";
import { OpenAICompatibleProvider } from "@/lib/ai/openai-compatible";
import type { AiProvider } from "@/lib/ai/types";
import type { AiProviderName } from "@/lib/constants";

// ---------------------------------------------------------------------------
// Settings key names used in the site_settings table (locale = "").
// ---------------------------------------------------------------------------

const DB_KEYS = {
  gemini:   { key: "ai_key_gemini",   model: "ai_model_gemini" },
  openai:   { key: "ai_key_openai",   model: "ai_model_openai" },
  deepseek: { key: "ai_key_deepseek", model: "ai_model_deepseek" },
  mimo:     { key: "ai_key_mimo",     model: "ai_model_mimo",   base: "ai_mimo_base_url" },
  custom:   { key: "ai_key_custom",   model: "ai_custom_model", base: "ai_custom_base_url" },
} as const;

type AiSettings = {
  keys: Partial<Record<AiProviderName, string>>;
  models: Partial<Record<AiProviderName, string>>;
  bases: Partial<Record<"mimo" | "custom", string>>;
};

/** Cache the settings read for the current request (avoids N queries). */
let _cached: AiSettings | null = null;

async function loadAiSettings(): Promise<AiSettings> {
  if (_cached) return _cached;
  const rows = await prisma.siteSetting.findMany({
    where: {
      locale: "",
      key: { startsWith: "ai_" },
    },
    select: { key: true, value: true },
  });
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  _cached = {
    keys: {
      gemini:   map[DB_KEYS.gemini.key]   || undefined,
      openai:   map[DB_KEYS.openai.key]   || undefined,
      deepseek: map[DB_KEYS.deepseek.key] || undefined,
      mimo:     map[DB_KEYS.mimo.key]     || undefined,
      custom:   map[DB_KEYS.custom.key]   || undefined,
    },
    models: {
      gemini:   map[DB_KEYS.gemini.model]   || undefined,
      openai:   map[DB_KEYS.openai.model]   || undefined,
      deepseek: map[DB_KEYS.deepseek.model] || undefined,
      mimo:     map[DB_KEYS.mimo.model]     || undefined,
      custom:   map[DB_KEYS.custom.model]   || undefined,
    },
    bases: {
      mimo:   map[DB_KEYS.mimo.base]   || undefined,
      custom: map[DB_KEYS.custom.base] || undefined,
    },
  };
  return _cached;
}

/** Reset the in-request cache (call after saving settings). */
export function resetAiSettingsCache(): void {
  _cached = null;
}

// ---------------------------------------------------------------------------
// Credential checks
// ---------------------------------------------------------------------------

function envKey(name: AiProviderName): string | undefined {
  switch (name) {
    case "gemini":   return process.env.GEMINI_API_KEY;
    case "openai":   return process.env.OPENAI_API_KEY;
    case "deepseek": return process.env.DEEPSEEK_API_KEY;
    case "mimo":     return process.env.MIMO_API_KEY;
    case "custom":   return process.env.CUSTOM_API_KEY;
    default:         return undefined;
  }
}

function envBaseUrl(name: AiProviderName): string | undefined {
  switch (name) {
    case "mimo":   return process.env.MIMO_BASE_URL;
    case "custom": return process.env.CUSTOM_BASE_URL;
    default:       return undefined;
  }
}

function envModel(name: AiProviderName): string | undefined {
  switch (name) {
    case "gemini":   return process.env.AI_MODEL || process.env.GEMINI_MODEL;
    case "openai":   return process.env.AI_MODEL || process.env.OPENAI_MODEL;
    case "deepseek": return process.env.AI_MODEL || process.env.DEEPSEEK_MODEL;
    case "mimo":     return process.env.AI_MODEL || process.env.MIMO_MODEL;
    case "custom":   return process.env.AI_MODEL || process.env.CUSTOM_MODEL;
    default:         return undefined;
  }
}

export async function providerHasCredentials(name: string): Promise<boolean> {
  if (name === "mock") return true;
  const s = await loadAiSettings();
  const dbKey = s.keys[name as AiProviderName];
  if (dbKey) return true;
  if (envKey(name as AiProviderName)) return true;
  return false;
}

// ---------------------------------------------------------------------------
// Provider construction
// ---------------------------------------------------------------------------

function buildProvider(
  name: AiProviderName,
  apiKey: string,
  baseUrl?: string,
  model?: string,
): AiProvider {
  switch (name) {
    case "gemini":
      return new GeminiProvider(apiKey, model);
    case "openai":
      return new OpenAICompatibleProvider({
        name: "openai",
        apiKey,
        baseUrl: baseUrl || "https://api.openai.com/v1",
        model: model || "gpt-4o-mini",
        jsonMode: true,
      });
    case "deepseek":
      return new OpenAICompatibleProvider({
        name: "deepseek",
        apiKey,
        baseUrl: baseUrl || "https://api.deepseek.com/v1",
        model: model || "deepseek-chat",
        jsonMode: true,
      });
    case "mimo":
      return new OpenAICompatibleProvider({
        name: "mimo",
        apiKey,
        baseUrl: baseUrl || "https://api.siliconflow.cn/v1",
        model: model || "MiMo-7B-RL",
      });
    case "custom":
      return new OpenAICompatibleProvider({
        name: "custom",
        apiKey,
        baseUrl: baseUrl || "https://api.openai.com/v1",
        model: model || "default",
      });
    case "mock":
    default:
      return new MockProvider();
  }
}

// ---------------------------------------------------------------------------
// Resolution
// ---------------------------------------------------------------------------

export type ResolvedProvider = {
  providerName: string;
  adapter: AiProvider;
  model: string;
};

/**
 * Resolution order: admin setting `ai_provider` (DB) → env `AI_PROVIDER` → mock.
 * For each candidate, check DB-stored key first, then env key.
 */
export async function resolveProvider(): Promise<ResolvedProvider> {
  const s = await loadAiSettings();

  const providerSetting = await prisma.siteSetting.findUnique({
    where: { key_locale: { key: "ai_provider", locale: "" } },
  });
  const candidates = [
    providerSetting?.value,
    process.env.AI_PROVIDER,
    "mock",
  ].filter((v): v is string => Boolean(v));

  for (const candidate of candidates) {
    const name = candidate as AiProviderName;
    const apiKey = s.keys[name] || envKey(name);
    if (!apiKey && name !== "mock") continue;

    const baseUrl = s.bases[name as keyof typeof s.bases] || envBaseUrl(name);
    const model = s.models[name] || envModel(name);
    const adapter = buildProvider(name, apiKey || "", baseUrl, model);
    return { providerName: adapter.name, adapter, model: adapter.model };
  }

  const adapter = new MockProvider();
  return { providerName: adapter.name, adapter, model: adapter.model };
}

// ---------------------------------------------------------------------------
// For the settings UI
// ---------------------------------------------------------------------------

export type ProviderInfo = {
  name: string;
  configured: boolean;
  model: string;
  dbKeySet: boolean;
  envKeySet: boolean;
};

export async function availableProviders(): Promise<ProviderInfo[]> {
  const s = await loadAiSettings();
  return (["gemini", "openai", "deepseek", "mimo", "custom"] as const).map(
    (name) => {
      const dbKeySet = Boolean(s.keys[name]);
      const envKeySet = Boolean(envKey(name));
      return {
        name,
        configured: dbKeySet || envKeySet,
        model: s.models[name] || envModel(name) || modelHint(name),
        dbKeySet,
        envKeySet,
      };
    },
  );
}

export async function getProviderDbKeys(): Promise<Record<string, string>> {
  const s = await loadAiSettings();
  return {
    ai_key_gemini:       s.keys.gemini ?? "",
    ai_key_openai:       s.keys.openai ?? "",
    ai_key_deepseek:     s.keys.deepseek ?? "",
    ai_key_mimo:         s.keys.mimo ?? "",
    ai_key_custom:       s.keys.custom ?? "",
    ai_mimo_base_url:    s.bases.mimo ?? "",
    ai_custom_base_url:  s.bases.custom ?? "",
    ai_model_gemini:     s.models.gemini ?? "",
    ai_model_openai:     s.models.openai ?? "",
    ai_model_deepseek:   s.models.deepseek ?? "",
    ai_model_mimo:       s.models.mimo ?? "",
    ai_custom_model:     s.models.custom ?? "",
  };
}

function modelHint(name: string): string {
  switch (name) {
    case "gemini":   return "gemini-2.0-flash";
    case "openai":   return "gpt-4o-mini";
    case "deepseek": return "deepseek-chat";
    case "mimo":     return "MiMo-7B-RL";
    case "custom":   return "";
    default:         return "mock-1";
  }
}
