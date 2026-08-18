"use server";

import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";
import { runPipeline, runPipelineBulk } from "@/lib/pipeline/pipeline";
import type { PipelineStage } from "@/lib/pipeline/types";

/** Trigger the enrichment pipeline for a single listing. */
export async function triggerPipeline(input: {
  listingId: string;
  locale?: string;
  resumeFrom?: PipelineStage;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("listing.edit");
  const result = await runPipeline(input.listingId, {
    locale: input.locale ?? "en",
    triggeredById: user.id,
    resumeFrom: input.resumeFrom,
  });
  return { ok: result.ok, error: result.error };
}

/** Trigger pipelines for multiple listings in bulk. */
export async function triggerPipelineBulk(input: {
  listingIds: string[];
  locale?: string;
}): Promise<{ ok: boolean; started?: number; error?: string }> {
  const user = await requirePermission("listing.edit");
  if (!input.listingIds.length) return { ok: false, error: "No listings selected." };
  if (input.listingIds.length > 50) {
    return { ok: false, error: "Max 50 listings per bulk run." };
  }
  const result = await runPipelineBulk(input.listingIds, {
    locale: input.locale ?? "en",
    triggeredById: user.id,
  });
  return { ok: true, started: result.started };
}

/** Trigger pipelines for all draft listings (bulk one-click enrichment). */
export async function triggerPipelineAllDrafts(input: {
  locale?: string;
}): Promise<{ ok: boolean; started?: number; error?: string }> {
  const user = await requirePermission("listing.edit");

  const drafts = await prisma.listing.findMany({
    where: { status: "draft" },
    select: { id: true },
    take: 20, // process in manageable batches
    orderBy: { updatedAt: "asc" },
  });

  if (drafts.length === 0) {
    return { ok: false, error: "No draft listings found." };
  }

  const result = await runPipelineBulk(
    drafts.map((d) => d.id),
    { locale: input.locale, triggeredById: user.id },
  );

  await audit({
    actorId: user.id,
    action: "pipeline.bulk_all_drafts",
    entityType: "listing",
    metadata: { count: result.started },
  });

  return { ok: true, started: result.started };
}
/** Get pipeline status for a listing (for UI polling). */
export async function getPipelineStatus(input: {
  listingId: string;
}): Promise<{
  status: string | null;
  currentStage: string | null;
  stagesCompleted: string[];
  errorMessage: string | null;
  jobs: { stage: string; status: string; error: string | null }[];
} | null> {
  await requirePermission("listing.read");
  const pipeline = await prisma.enrichmentPipeline.findUnique({
    where: { listingId: input.listingId },
    include: {
      jobs: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!pipeline) return null;
  return {
    status: pipeline.status,
    currentStage: pipeline.currentStage,
    stagesCompleted: JSON.parse(pipeline.stagesCompleted),
    errorMessage: pipeline.errorMessage,
    jobs: pipeline.jobs.map((j) => ({
      stage: j.stage,
      status: j.status,
      error: j.errorMessage,
    })),
  };
}
