export const ROLES = [
  "owner",
  "admin",
  "editor",
  "reviewer",
  "listing_manager",
] as const;
export type Role = (typeof ROLES)[number];

export const CONTENT_STATUSES = [
  "draft",
  "in_review",
  "approved",
  "scheduled",
  "published",
  "archived",
] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const LISTING_STATUSES = [
  "draft",
  "pending_review",
  "published",
  "suspended",
  "archived",
] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const AI_JOB_STATUSES = [
  "queued",
  "running",
  "completed",
  "partial",
  "failed",
] as const;
export type AiJobStatus = (typeof AI_JOB_STATUSES)[number];

export const AI_PROVIDERS = [
  "mock",
  "gemini",
  "openai",
  "deepseek",
  "mimo",
  "custom",
] as const;
export type AiProviderName = (typeof AI_PROVIDERS)[number];

export const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const PAGE_SLUGS = [
  "about",
  "contact",
  "privacy",
  "terms",
  "disclaimer",
] as const;
