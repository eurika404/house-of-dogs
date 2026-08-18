import type { AiGenerateInput, AiGenerateResult, AiProvider } from "@/lib/ai/types";

/**
 * Works with OpenAI, DeepSeek, MiMo and any OpenAI-compatible endpoint.
 * `jsonMode` is only sent when the backend is known to support it.
 */
export class OpenAICompatibleProvider implements AiProvider {
  readonly name: string;
  readonly model: string;
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly jsonMode: boolean;

  constructor(options: {
    name: string;
    apiKey: string;
    baseUrl: string;
    model: string;
    jsonMode?: boolean;
  }) {
    this.name = options.name;
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.model = options.model;
    this.jsonMode = options.jsonMode ?? false;
  }

  async generate(input: AiGenerateInput): Promise<AiGenerateResult> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          ...(input.system ? [{ role: "system", content: input.system }] : []),
          { role: "user", content: input.prompt },
        ],
        temperature: input.temperature ?? Number(process.env.AI_TEMPERATURE ?? 0.7),
        max_tokens:
          input.maxTokens ?? Number(process.env.AI_MAX_TOKENS ?? 4096),
        ...(input.json && this.jsonMode
          ? { response_format: { type: "json_object" } }
          : {}),
      }),
      signal: AbortSignal.timeout(120_000),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(
        `${this.name} API error ${res.status}: ${body.slice(0, 300)}`,
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { total_tokens?: number };
    };
    const text = data.choices?.[0]?.message?.content ?? "";
    if (!text) throw new Error(`${this.name} returned an empty response`);
    return { text, tokenUsage: data.usage?.total_tokens };
  }
}
