import { z } from "zod";

// ---------------------------------------------------------------------------
// Provider contract
// ---------------------------------------------------------------------------

export interface AiGenerateInput {
  prompt: string;
  system?: string;
  json?: boolean;
  maxTokens?: number;
  temperature?: number;
}

export interface AiGenerateResult {
  text: string;
  tokenUsage?: number;
}

export interface AiProvider {
  readonly name: string;
  readonly model: string;
  generate(input: AiGenerateInput): Promise<AiGenerateResult>;
}

// ---------------------------------------------------------------------------
// Output schemas (what we expect models to return)
// ---------------------------------------------------------------------------

export const ListingContentSchema = z.object({
  name: z.string().min(1),
  shortDescription: z.string().min(20).max(300),
  description: z.string().min(200),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(180).optional(),
});
export type ListingContent = z.infer<typeof ListingContentSchema>;

/** Richer output schema for imported listings (includes keywords array). */
export const ImportedListingContentSchema = z.object({
  name: z.string().min(1),
  shortDescription: z.string().min(20).max(300),
  description: z.string().min(150),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(180).optional(),
  keywords: z.array(z.string()).max(8).optional(),
});
export type ImportedListingContent = z.infer<typeof ImportedListingContentSchema>;

/** Schema for a single imported row from xlsx/csv. */
export const ImportRowSchema = z.object({
  name: z.string().min(1),
  city: z.string().optional().default(""),
  region: z.string().optional().default(""),
  address: z.string().optional().default(""),
  zip: z.string().optional().default(""),
  country: z.string().optional().default("Germany"),
  website: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  email: z.string().optional().default(""),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  coverImage: z.string().optional().default(""),
  category: z.string().optional().default(""),
  rating: z.number().optional(),
  ratingCount: z.number().optional(),
  services: z.array(z.string()).optional().default([]),
  attributes: z.array(z.string()).optional().default([]),
  existingDescription: z.string().optional().default(""),
  temporarilyClosed: z.boolean().optional().default(false),
  placeId: z.string().optional().default(""),
});
export type ImportRow = z.infer<typeof ImportRowSchema>;

export const ContentTranslationSchema = z.object({
  title: z.string().min(1),
  excerpt: z.string().optional(),
  body: z.string().min(1),
});
export type ContentTranslation = z.infer<typeof ContentTranslationSchema>;

export const ListingTranslationSchema = z.object({
  name: z.string().min(1),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
});
export type ListingTranslation = z.infer<typeof ListingTranslationSchema>;

export const PageContentSchema = z.object({
  title: z.string().min(1),
  excerpt: z.string().optional(),
  body: z.string().min(200),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(180).optional(),
});
export type PageContent = z.infer<typeof PageContentSchema>;

// ---------------------------------------------------------------------------
// Brief schemas (what admins submit when creating jobs)
// ---------------------------------------------------------------------------

export const ListingBriefSchema = z.object({
  name: z.string().min(2),
  city: z.string().min(1),
  region: z.string().optional(),
  country: z.string().default("Germany"),
  website: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  highlights: z.string().optional(),
  tone: z.string().default("warm, professional, trustworthy"),
  initialStatus: z.enum(["draft", "pending_review"]).default("draft"),
  categoryIds: z.array(z.string()).default([]),
});
export type ListingBrief = z.infer<typeof ListingBriefSchema>;

export const TranslateBriefSchema = z.object({
  scope: z
    .object({
      articles: z.boolean().default(true),
      pages: z.boolean().default(true),
      listings: z.boolean().default(true),
    })
    .default({ articles: true, pages: true, listings: true }),
  itemIds: z.array(z.string()).default([]), // limit to specific content items
  listingIds: z.array(z.string()).default([]),
});
export type TranslateBrief = z.infer<typeof TranslateBriefSchema>;

export const PageBriefSchema = z.object({
  pageSlug: z.string().min(1),
  brand: z.string().default("House of Dogs"),
  tagline: z.string().optional(),
  description: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default("Germany"),
  contactEmail: z.string().optional(),
  audience: z.string().default("dog owners looking for trusted day care for their dog in Germany"),
  tone: z.string().default("warm, professional, trustworthy"),
});
export type PageBrief = z.infer<typeof PageBriefSchema>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract a JSON object from model output (handles code fences / prose). */
export function extractJson(text: string): unknown {
  let cleaned = text.trim();
  const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) cleaned = fence[1].trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Model did not return JSON");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}
