// Directory Content Enrichment Pipeline — KDDE types
// 7 stages: enrich → entities → relationships → ai → seo → media → publish

export const PIPELINE_STAGES = [
  "enrich",
  "entities",
  "relationships",
  "ai",
  "seo",
  "media",
  "publish",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export const STAGE_LABELS: Record<PipelineStage, string> = {
  enrich: "Knowledge Enrichment",
  entities: "Entity Extraction",
  relationships: "Relationship Mapping",
  ai: "AI Content Generation",
  seo: "SEO Optimization",
  media: "Media Sync",
  publish: "Publish & Validate",
};

export const STAGE_DESCRIPTIONS: Record<PipelineStage, string> = {
  enrich: "Gather facts, contacts, reviews, and services into a knowledge snapshot",
  entities: "Extract standalone entities (services, specializations, amenities)",
  relationships: "Bridge entities to categories, tags, and global data",
  ai: "AI writes comprehensive directory content from the knowledge snapshot",
  seo: "Generate SEO metadata, schema markup, and E-E-A-T scoring",
  media: "Validate and sync cover images and gallery assets",
  publish: "Safety guard: verify content quality, then publish and revalidate cache",
};

export const JOB_TYPE_BY_STAGE: Record<PipelineStage, string> = {
  enrich: "pipeline_enrich",
  entities: "pipeline_entities",
  relationships: "pipeline_relationships",
  ai: "pipeline_ai",
  seo: "pipeline_seo",
  media: "pipeline_media",
  publish: "pipeline_publish",
};

export type PipelineStatus = "pending" | "running" | "completed" | "failed";

export type StageResult = {
  ok: boolean;
  error?: string;
  data?: Record<string, unknown>;
};

export type KnowledgeData = {
  facts: {
    name: string;
    category: string;
    city: string;
    region: string;
    address: string;
    country: string;
    website: string;
    phone: string;
    email: string;
    rating: number | null;
    ratingCount: number;
    coordinates: { lat: number; lng: number } | null;
    temporarilyClosed: boolean;
  };
  services: string[];
  amenities: string[];
  specializations: string[];
  existingDescription: string;
  sourceData: Record<string, unknown>;
};

export type AiContentResult = {
  contentLong: string;
  highlights: string[];
  reviewSummary: string;
  faq: { question: string; answer: string }[];
};

export type SeoResult = {
  title: string;
  description: string;
  keywords: string[];
  eeatScore: number;
  schemaJson: Record<string, unknown>;
};
