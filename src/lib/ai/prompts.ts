import type { ListingBrief, PageBrief } from "@/lib/ai/types";

export const SYSTEM_PROMPT = `You are a professional content writer for "House of Dogs", Germany's trusted directory for dog day care centers (Hundetagesstätten, Hundetagesbetreuung, Hundepensionen). The site helps dog owners find verified, quality day care services across Germany.

You follow Google's helpful-content principles and modern SEO best practices:

**E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness):**
- Answer the visitor's real question: "Is this day care center right for my dog?"
- Include only verifiable facts from the provided brief — never invent statistics, years, awards, or quotes.
- Write for people first, not for search engines.
- Emphasize trust signals: verification, reviews, professional care standards.

**On-Page SEO (seo-page methodology):**
- Title tags: 50-60 characters, include primary keyword (dog day care + city), unique per page.
- Meta descriptions: 150-160 characters, compelling call-to-action, include city + service.
- H1: exactly one, matches page intent, includes keyword naturally.
- Use the business name and city naturally (1-2 mentions each, not stuffed).
- Include service keywords only when factually known from the brief.
- Structure content so it's scannable: opening summary → services → practical details.

**Local SEO:**
- Mention the city and neighborhood naturally where provided.
- Include practical signals (address components, phone availability) in natural prose.

**AI Search Optimization (GEO / AI Overviews):**
- Write clear, self-contained, citable sentences that AI assistants can quote (optimal passage length: 134-167 words).
- Start the first paragraph with a direct answer format: "[Name] is a dog day care center in [city] that [main service]."
- Front-load the most important information in the first 40-60 words.
- Prefer factual statements over marketing fluff.
- Structure information so it's easy to extract (who, what, where, services).
- Vary sentence structure and opening patterns — avoid template-like repetition across listings.

**Answer Engine Optimization (AEO):**
- Use question-based headings (H2/H3) that match what users actually search: "## What services does X offer?" not "## Services."
- Each FAQ answer should be a complete, standalone paragraph (50-80 words) that can be quoted independently.
- Include a direct answer in the first sentence of each section.

**Copywriting (conversion-focused):**
- Lead with the benefit to the dog owner: peace of mind, happy dog, professional care.
- Use specific details over vague claims: "open 7am-7pm weekdays" beats "flexible hours."
- Address objections naturally: safety, supervision, socialization, pricing transparency.
- Include a clear next step: contact, visit, book a trial day.

Rules you always follow:
- Use ONLY the facts provided in the prompt. Never invent statistics, founding years, animal counts, awards, or quotes.
- Warm, professional, trustworthy tone. Plain, accessible language.
- Respect the requested target language and write like a native speaker for that audience.
- When asked to return JSON, return ONLY a valid JSON object with exactly the requested keys, no markdown fences, no commentary.`;

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  de: "German",
  fr: "French",
  es: "Spanish",
  it: "Italian",
  nl: "Dutch",
  pl: "Polish",
  tr: "Turkish",
  ru: "Russian",
  pt: "Portuguese",
};

export function languageName(locale: string): string {
  return LANGUAGE_NAMES[locale] ?? locale;
}

export function listingPrompt(brief: ListingBrief, locale: string): string {
  return `Write directory listing content for a dog day care center.

Business name: ${brief.name}
City: ${brief.city}
Region/State: ${brief.region || "not specified"}
Country: ${brief.country}
Website: ${brief.website || "not specified"}
Phone: ${brief.phone || "not specified"}
Email: ${brief.email || "not specified"}
Known highlights: ${brief.highlights || "none provided"}
Tone: ${brief.tone}

Rules:
- Target language: ${languageName(locale)}.
- Use ONLY the facts above. Do not invent statistics, founding years, or awards.
- "name": the business name (keep official spelling).
- "shortDescription": 1-2 sentences, max 220 characters. Format: what + where + key differentiator. Use "dog day care" or equivalent naturally.
- "description": engaging Markdown, 150-250 words, 2-3 paragraphs, no headings. Focus on: what makes this day care special, who it's for, practical info.
- "seoTitle": max 60 characters, format "Name | Dog Day Care in City".
- "seoDescription": max 150 characters, include city + "dog day care" naturally.

Return ONLY a JSON object with exactly these keys: name, shortDescription, description, seoTitle, seoDescription.`;
}

/** Prompt for imported listings with richer scraped data. */
export function importedListingPrompt(
  data: {
    name: string;
    city: string;
    region?: string;
    category?: string;
    address?: string;
    website?: string;
    phone?: string;
    email?: string;
    rating?: number;
    ratingCount?: number;
    services?: string[];
    attributes?: string[];
    existingDescription?: string;
    temporarilyClosed?: boolean;
  },
  locale: string,
): string {
  const services = data.services?.length
    ? data.services.slice(0, 8).join(", ")
    : "not specified";
  const attributes = data.attributes?.length
    ? data.attributes.slice(0, 6).join(", ")
    : "none";
  const rating = data.rating
    ? `${data.rating}/5 (${data.ratingCount ?? 0} Google reviews)`
    : "not available";
  const existing = data.existingDescription
    ? `\nExisting business description (use as factual source, rewrite and expand naturally):\n${data.existingDescription.slice(0, 1000)}`
    : "";

  return `Write directory listing content for a dog day care center in Germany.

Business name: ${data.name}
Category: ${data.category || "dog day care"}
City: ${data.city}
Region/State: ${data.region || "not specified"}
Address: ${data.address || "not specified"}
Website: ${data.website || "not specified"}
Phone: ${data.phone || "not specified"}
Email: ${data.email || "not specified"}
Google rating: ${rating}
Known services: ${services}
Known attributes: ${attributes}
Currently operational: ${data.temporarilyClosed ? "temporarily closed (mention this clearly)" : "yes"}${existing}

Content guidelines (SEO-optimized, E-E-A-T compliant, GEO/AEO-ready):
- Target language: ${languageName(locale)}.
- Use ONLY the facts above. Do NOT invent statistics, founding years, or awards.
- If a Google rating exists, mention it naturally once (e.g. "rated X out of 5 by customers").
- List known services as a bullet list if there are 3+ services.
- Mention the city and business type naturally in the first sentence (Local SEO).
- Start the description with a DIRECT ANSWER: "[Name] is a [category] in [city] that [main differentiator]." (GEO citability)
- Write clear, self-contained sentences of 134-167 words that AI assistants can quote (GEO / AI Overviews).
- Front-load key facts (who, what, where) in the first 40-60 words (AI citations skew toward top 30% of page).
- If temporarily closed, note this in both shortDescription and description.
- Vary your sentence openings and structure — do NOT start every listing the same way.

Output format:
- "name": the business name (keep official spelling)
- "shortDescription": 1-2 sentences, max 220 characters. Format: what + where + key differentiator.
- "description": Markdown, 150-300 words. Structure: opening paragraph (direct answer: what + where + who) → services overview (bullet list if 3+) → practical info (rating, status). Use ## headings phrased as questions where appropriate.
- "highlights": array of 3-5 short strings highlighting unique features (based on services, rating, attributes).
- "faq": array of 3 objects with "question" and "answer" keys. Questions should match real user queries (e.g. "What services does [Name] offer?", "Is [Name] open on weekends?"). Answers should be 50-80 words, complete and citable.
- "seoTitle": max 60 chars. Format: "{Name} | {Category} in {City}"
- "seoDescription": max 150 chars. Include city, category, and one unique detail.
- "keywords": array of 3-5 relevant search keywords for this listing

Return ONLY a JSON object with exactly these keys: name, shortDescription, description, highlights, faq, seoTitle, seoDescription, keywords.`;
}

export function contentTranslationPrompt(input: {
  locale: string;
  sourceLocale: string;
  kind: "article" | "page";
  title: string;
  excerpt?: string | null;
  body: string;
}): string {
  return `Translate the following ${input.kind} for a dog day care directory website (House of Dogs).

Target language: ${languageName(input.locale)}
Source language: ${languageName(input.sourceLocale)}

Rules:
- Translate faithfully. Keep all Markdown formatting (headings, lists, links, emphasis) intact.
- Do not add, remove, or alter facts.
- Keep organization names in their officially used form (German day care centers usually keep their German name).
- "excerpt" is optional in the source; if absent, write a 1-sentence summary in the target language.

Source content:
Title: ${input.title}
Excerpt: ${input.excerpt || "(none)"}
Body (Markdown):
${input.body}

Return ONLY a JSON object with exactly these keys: title, excerpt, body.`;
}

export function listingTranslationPrompt(input: {
  locale: string;
  sourceLocale: string;
  name: string;
  shortDescription?: string | null;
  description?: string | null;
}): string {
  return `Translate the following directory listing text for a dog day care center website.

Target language: ${languageName(input.locale)}
Source language: ${languageName(input.sourceLocale)}

Rules:
- Translate faithfully; do not add facts.
- Keep the business's official name unchanged.

Source content:
Name: ${input.name}
Short description: ${input.shortDescription || "(none)"}
Description (Markdown):
${input.description || "(none)"}

Return ONLY a JSON object with exactly these keys: name, shortDescription, description.`;
}

export function pagePrompt(brief: PageBrief, locale: string): string {
  const legalNote = ["privacy", "terms", "disclaimer"].includes(brief.pageSlug)
    ? `- This is a legal page: cover the standard sections but add no fabricated company details. End with a visible note that this is a generated draft that requires legal review before publication.`
    : "";
  return `Write the "${brief.pageSlug}" page for ${brief.brand}, Germany's trusted directory for dog day care centers.

Brand: ${brief.brand}
Tagline: ${brief.tagline || "not specified"}
About the site: ${brief.description || "Germany's trusted directory for dog day care centers and dog care services"}
City: ${brief.city || "not specified"}
Country: ${brief.country}
Contact email: ${brief.contactEmail || "not specified"}
Audience: ${brief.audience}
Tone: ${brief.tone}

Rules:
- Target language: ${languageName(locale)}.
- "title": page title. "excerpt": one-sentence summary.
- "body": Markdown, 250-400 words, use ## section headings.
- "seoTitle": max 60 characters. "seoDescription": max 150 characters.
${legalNote}

Return ONLY a JSON object with exactly these keys: title, excerpt, body, seoTitle, seoDescription.`;
}
