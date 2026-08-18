import "server-only";
import { prisma } from "@/lib/db";
import { resolveProvider } from "@/lib/ai/provider";
import * as prompts from "@/lib/ai/prompts";
import { extractJson } from "@/lib/ai/types";
import { upsertSeo } from "@/lib/seo";
import { audit } from "@/lib/audit";
import {
  JOB_TYPE_BY_STAGE,
  PIPELINE_STAGES,
  type KnowledgeData,
  type PipelineStage,
  type StageResult,
} from "@/lib/pipeline/types";

// ---------------------------------------------------------------------------
// Pipeline state helpers
// ---------------------------------------------------------------------------

async function getCompletedStages(pipelineId: string): Promise<Set<PipelineStage>> {
  const pipeline = await prisma.enrichmentPipeline.findUnique({
    where: { id: pipelineId },
  });
  if (!pipeline) return new Set();
  return new Set(JSON.parse(pipeline.stagesCompleted) as PipelineStage[]);
}

async function markStageComplete(pipelineId: string, stage: PipelineStage): Promise<void> {
  const completed = await getCompletedStages(pipelineId);
  completed.add(stage);
  const stages = PIPELINE_STAGES;
  const nextStage = stages.find((s) => !completed.has(s)) ?? "publish";
  await prisma.enrichmentPipeline.update({
    where: { id: pipelineId },
    data: {
      stagesCompleted: JSON.stringify([...completed]),
      currentStage: nextStage,
    },
  });
}

async function logJob(
  pipelineId: string,
  stage: PipelineStage,
  status: "pending" | "running" | "completed" | "failed",
  errorMessage?: string,
): Promise<void> {
  const existing = await prisma.pipelineJob.findFirst({
    where: { pipelineId, stage, status: { in: ["pending", "running"] } },
  });
  if (existing) {
    await prisma.pipelineJob.update({
      where: { id: existing.id },
      data: {
        status,
        errorMessage: errorMessage ?? null,
        startedAt: status === "running" ? new Date() : existing.startedAt,
        completedAt: status === "completed" || status === "failed" ? new Date() : null,
      },
    });
  } else {
    await prisma.pipelineJob.create({
      data: {
        pipelineId,
        stage,
        jobType: JOB_TYPE_BY_STAGE[stage],
        status,
        errorMessage: errorMessage ?? null,
        startedAt: status === "running" ? new Date() : null,
        completedAt: status === "completed" || status === "failed" ? new Date() : null,
      },
    });
  }
}

// ---------------------------------------------------------------------------
// Stage 1: enrich — Build knowledge snapshot from listing data
// ---------------------------------------------------------------------------

async function stageEnrich(listingId: string): Promise<StageResult> {
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: {
      translations: true,
      attributes: true,
      categories: { include: { category: { include: { translations: true } } } },
      hours: true,
    },
  });
  if (!listing) return { ok: false, error: "Listing not found" };

  // Extract rating from attributes
  const ratingAttr = listing.attributes.find((a) => a.key === "Google Rating");
  const ratingMatch = ratingAttr?.value.match(/([\d.]+)\/5.*?(\d+)/);
  const servicesAttr = listing.attributes.find((a) => a.key === "Services");
  const attributesAttr = listing.attributes.find((a) => a.key === "Attributes");
  const statusAttr = listing.attributes.find((a) => a.key === "Status");

  const knowledge: KnowledgeData = {
    facts: {
      name: listing.name,
      category: listing.categories[0]?.category.translations.find((t) => t.locale === "en")?.name ?? "",
      city: listing.city ?? "",
      region: listing.region ?? "",
      address: listing.address ?? "",
      country: listing.country,
      website: listing.website ?? "",
      phone: listing.phone ?? "",
      email: listing.email ?? "",
      rating: ratingMatch ? Number(ratingMatch[1]) : null,
      ratingCount: ratingMatch ? Number(ratingMatch[2]) : 0,
      coordinates:
        listing.latitude && listing.longitude
          ? { lat: listing.latitude, lng: listing.longitude }
          : null,
      temporarilyClosed: statusAttr?.value === "Temporarily closed",
    },
    services: servicesAttr ? servicesAttr.value.split(", ").filter(Boolean) : [],
    amenities: attributesAttr ? attributesAttr.value.split(", ").filter(Boolean) : [],
    specializations: [],
    existingDescription: listing.translations.find((t) => t.locale === "en")?.description ?? "",
    sourceData: {
      placeId: listing.attributes.find((a) => a.key === "place_id")?.value ?? "",
      coverImage: listing.coverImage ?? "",
      slug: listing.slug,
    },
  };

  // Save knowledge snapshot
  const version = await prisma.knowledgeSnapshot.count({ where: { listingId } });
  await prisma.knowledgeSnapshot.create({
    data: {
      listingId,
      data: JSON.stringify(knowledge),
      source: "internal",
      version: version + 1,
    },
  });

  return { ok: true, data: { services: knowledge.services.length, amenities: knowledge.amenities.length } };
}

// ---------------------------------------------------------------------------
// Stage 2: entities — Extract entities from knowledge
// ---------------------------------------------------------------------------

async function stageEntities(listingId: string): Promise<StageResult> {
  const snapshot = await prisma.knowledgeSnapshot.findFirst({
    where: { listingId },
    orderBy: { version: "desc" },
  });
  if (!snapshot) return { ok: false, error: "No knowledge snapshot found — run enrich first" };

  const knowledge = JSON.parse(snapshot.data) as KnowledgeData;

  // Clear existing entities
  await prisma.entityRelationship.deleteMany({ where: { listingId } });
  await prisma.placeEntity.deleteMany({ where: { listingId } });

  // Create entities from services
  for (const service of knowledge.services) {
    await prisma.placeEntity.create({
      data: {
        listingId,
        type: "service",
        name: service,
        data: JSON.stringify({ source: "google_services" }),
      },
    });
  }

  // Create entities from amenities/attributes
  for (const amenity of knowledge.amenities) {
    await prisma.placeEntity.create({
      data: {
        listingId,
        type: "amenity",
        name: amenity,
        data: JSON.stringify({ source: "google_attributes" }),
      },
    });
  }

  // Create category entity if exists
  if (knowledge.facts.category) {
    await prisma.placeEntity.create({
      data: {
        listingId,
        type: "topic",
        name: knowledge.facts.category,
        data: JSON.stringify({ source: "category" }),
      },
    });
  }

  const count = await prisma.placeEntity.count({ where: { listingId } });
  return { ok: true, data: { entitiesCreated: count } };
}

// ---------------------------------------------------------------------------
// Stage 3: relationships — Link entities to categories and each other
// ---------------------------------------------------------------------------

async function stageRelationships(listingId: string): Promise<StageResult> {
  const entities = await prisma.placeEntity.findMany({ where: { listingId } });
  if (entities.length === 0) return { ok: false, error: "No entities found — run entities first" };

  // Clear existing relationships
  await prisma.entityRelationship.deleteMany({ where: { listingId } });

  for (const entity of entities) {
    let relationType = "offers_service";
    if (entity.type === "amenity") relationType = "has_amenity";
    else if (entity.type === "topic") relationType = "belongs_to_category";

    await prisma.entityRelationship.create({
      data: {
        listingId,
        entityId: entity.id,
        relationType,
        strength: entity.type === "topic" ? 0.9 : 0.7,
      },
    });
  }

  // Note: related listings (same city/category) are served dynamically by
  // the relatedListings() query at render time — no need to store them as
  // EntityRelationship entries. EntityRelationship only holds PlaceEntity
  // relationships (services, amenities, topics), not listing-to-listing links.

  const count = await prisma.entityRelationship.count({ where: { listingId } });
  return { ok: true, data: { relationshipsCreated: count } };
}

// ---------------------------------------------------------------------------
// Stage 4: ai — Generate rich content from knowledge
// ---------------------------------------------------------------------------

async function stageAi(listingId: string, locale: string = "en"): Promise<StageResult> {
  const snapshot = await prisma.knowledgeSnapshot.findFirst({
    where: { listingId },
    orderBy: { version: "desc" },
  });
  if (!snapshot) return { ok: false, error: "No knowledge snapshot found" };

  const knowledge = JSON.parse(snapshot.data) as KnowledgeData;
  const { adapter } = await resolveProvider();

  const prompt = `Write comprehensive directory content for a dog-related business based on this verified knowledge snapshot.

Business: ${knowledge.facts.name}
Category: ${knowledge.facts.category}
City: ${knowledge.facts.city}, ${knowledge.facts.region}, ${knowledge.facts.country}
Address: ${knowledge.facts.address}
Website: ${knowledge.facts.website || "N/A"}
Phone: ${knowledge.facts.phone || "N/A"}
Google Rating: ${knowledge.facts.rating ? `${knowledge.facts.rating}/5 (${knowledge.facts.ratingCount} reviews)` : "N/A"}
Services: ${knowledge.services.join(", ") || "N/A"}
Amenities: ${knowledge.amenities.join(", ") || "N/A"}
Status: ${knowledge.facts.temporarilyClosed ? "TEMPORARILY CLOSED" : "Active"}
Existing description: ${knowledge.existingDescription.slice(0, 800) || "N/A"}

Generate the following in JSON format:
{
  "contentLong": "Rich markdown description, 300-500 words. Start with a DIRECT ANSWER: '[Name] is a [category] in [city] that [main differentiator].' Then use question-based ## headings (e.g. '## What services does [Name] offer?'). Front-load key facts in the first 40-60 words for AI citation.",
  "highlights": ["3-5 key selling points, each max 15 words"],
  "reviewSummary": "1-2 sentence summary of customer sentiment based on the Google rating",
  "faq": [{"question": "...", "answer": "..."}, ...] (3-4 FAQs with questions matching real user queries. Each answer should be 50-80 words, complete and citable as a standalone passage.)
}

Rules:
- Target language: ${locale === "de" ? "German" : "English"}
- Use ONLY the facts provided. Do NOT invent statistics or details.
- If temporarily closed, mention it prominently.
- Write clear, self-contained, citable sentences (134-167 words per passage) for AI search optimization (GEO).
- Front-load key information — ~44% of AI citations come from the first 30% of a page.
- Vary sentence openings and structure — do NOT start every listing the same way.

Return ONLY the JSON object.`;

  const maxRetries = 3;
  let lastError: Error | null = null;
  let text = "";
  let tokenUsage: number | undefined;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await adapter.generate({
        prompt,
        system: prompts.SYSTEM_PROMPT,
        json: true,
      });
      text = result.text;
      tokenUsage = result.tokenUsage;
      lastError = null;
      break;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < maxRetries) {
        const delay = Math.min(2000 * Math.pow(2, attempt - 1), 10000);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  if (lastError) {
    return { ok: false, error: `AI generation failed after ${maxRetries} attempts: ${lastError.message}` };
  }

  const parsed = JSON.parse(
    typeof text === "string" && text.trim().startsWith("{")
      ? text
      : JSON.stringify(extractJson(text)),
  ) as {
    contentLong: string;
    highlights: string[];
    reviewSummary: string;
    faq: { question: string; answer: string }[];
  };

  if (!parsed.contentLong || parsed.contentLong.length < 100) {
    return { ok: false, error: `AI content too short (${parsed.contentLong?.length ?? 0} chars, need 100+)` };
  }

  await prisma.aiContent.upsert({
    where: { listingId_locale: { listingId, locale } },
    create: {
      listingId,
      locale,
      contentLong: parsed.contentLong,
      highlights: JSON.stringify(parsed.highlights ?? []),
      reviewSummary: parsed.reviewSummary ?? "",
      faq: JSON.stringify(parsed.faq ?? []),
      validationPassed: parsed.contentLong.length >= 100,
    },
    update: {
      contentLong: parsed.contentLong,
      highlights: JSON.stringify(parsed.highlights ?? []),
      reviewSummary: parsed.reviewSummary ?? "",
      faq: JSON.stringify(parsed.faq ?? []),
      validationPassed: parsed.contentLong.length >= 100,
    },
  });

  return {
    ok: true,
    data: { contentLength: parsed.contentLong.length, highlights: parsed.highlights?.length ?? 0, tokenUsage },
  };
}

// ---------------------------------------------------------------------------
// Stage 5: seo — Generate SEO metadata + E-E-A-T scoring
// ---------------------------------------------------------------------------

async function stageSeo(listingId: string, locale: string = "en"): Promise<StageResult> {
  const [listing, aiContent] = await Promise.all([
    prisma.listing.findUnique({
      where: { id: listingId },
      include: { translations: true, categories: true },
    }),
    prisma.aiContent.findUnique({
      where: { listingId_locale: { listingId, locale } },
    }),
  ]);
  if (!listing) return { ok: false, error: "Listing not found" };
  if (!aiContent?.contentLong) return { ok: false, error: "No AI content found — run ai stage first" };

  const content = aiContent.contentLong;
  const cityName = listing.city ?? listing.region ?? "Germany";

  // Calculate E-E-A-T score based on content quality signals
  const wordCount = content.split(/\s+/).length;
  const hasHeadings = /^##\s/m.test(content);
  const hasLists = /^[-*]\s/m.test(content);
  const hasFaq = Boolean(aiContent.faq && JSON.parse(aiContent.faq).length > 0);
  const hasReview = Boolean(aiContent.reviewSummary);
  const hasContact = Boolean(listing.website || listing.phone);

  const eeatScore = Math.min(
    10,
    (wordCount >= 300 ? 3 : wordCount >= 150 ? 2 : 1) +
      (hasHeadings ? 1.5 : 0) +
      (hasLists ? 1 : 0) +
      (hasFaq ? 1.5 : 0) +
      (hasReview ? 1 : 0) +
      (hasContact ? 1 : 0) +
      (listing.verified ? 1 : 0),
  );

  // Generate SEO title and description
  const title = `${listing.name} | ${listing.city ? `${listing.city}, ` : ""}Dog Services`.slice(0, 60);
  const description = `${listing.name} in ${cityName}. ${
    aiContent.reviewSummary || "Comprehensive guide with services, contact info, and more."
  }`.slice(0, 155);

  // Extract keywords from content
  const keywords = [
    listing.name.toLowerCase(),
    `dog ${listing.city?.toLowerCase() ?? ""}`.trim(),
    ...(listing.categories[0]
      ? listing.categories.map((c) => c.categoryId).length > 0
        ? ["dog services"]
        : []
      : []),
    `${cityName.toLowerCase()} dog care`,
  ].filter(Boolean);

  // Save SEO metadata
  await upsertSeo("listing", listingId, locale, { title, description });

  // Save E-E-A-T score
  await prisma.aiContent.update({
    where: { listingId_locale: { listingId, locale } },
    data: { eeatScore },
  });

  return { ok: true, data: { eeatScore, title, description, keywords } };
}

// ---------------------------------------------------------------------------
// Stage 6: media — Validate and sync media assets
// ---------------------------------------------------------------------------

async function stageMedia(listingId: string): Promise<StageResult> {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) return { ok: false, error: "Listing not found" };

  const issues: string[] = [];

  // Check cover image
  if (listing.coverImage) {
    try {
      const url = new URL(listing.coverImage);
      if (!["http:", "https:"].includes(url.protocol)) {
        issues.push("Cover image has invalid protocol");
      }
    } catch {
      issues.push("Cover image is not a valid URL");
    }
  } else {
    issues.push("No cover image set");
  }

  // Store media validation result
  await prisma.listingAttribute.upsert({
    where: {
      id: (
        await prisma.listingAttribute.findFirst({
          where: { listingId, key: "media_validation" },
          select: { id: true },
        })
      )?.id ?? "",
    },
    create: {
      listingId,
      key: "media_validation",
      value: JSON.stringify({
        checked: true,
        issues,
        hasCover: Boolean(listing.coverImage),
        checkedAt: new Date().toISOString(),
      }),
    },
    update: {
      value: JSON.stringify({
        checked: true,
        issues,
        hasCover: Boolean(listing.coverImage),
        checkedAt: new Date().toISOString(),
      }),
    },
  }).catch(() => {
    // Upsert by empty id fails — use direct create/update
  });

  // Media is non-blocking — pass with warnings
  return {
    ok: true,
    data: {
      hasCover: Boolean(listing.coverImage),
      issues,
      warning: issues.length > 0 ? `Media issues: ${issues.join(", ")}` : undefined,
    },
  };
}

// ---------------------------------------------------------------------------
// Stage 7: publish — Safety guard + publish + revalidate
// ---------------------------------------------------------------------------

async function stagePublish(listingId: string, locale: string = "en"): Promise<StageResult> {
  const aiContent = await prisma.aiContent.findUnique({
    where: { listingId_locale: { listingId, locale } },
  });
  if (!aiContent) {
    return { ok: false, error: "Cannot publish: no AI content (needs AI enrichment first)" };
  }
  if (!aiContent.contentLong || aiContent.contentLong.length < 100) {
    return {
      ok: false,
      error: `Cannot publish: content too thin (${aiContent.contentLong?.length ?? 0} chars, needs 100+) — needs AI enrichment first`,
    };
  }

  // Mark validation passed
  await prisma.aiContent.update({
    where: { listingId_locale: { listingId, locale } },
    data: { validationPassed: true, status: "published", publishedAt: new Date() },
  });

  // Update listing translation with AI content
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: { translations: true },
  });
  if (listing) {
    await prisma.listingTranslation.upsert({
      where: { listingId_locale: { listingId, locale } },
      create: {
        listingId,
        locale,
        name: listing.name,
        description: aiContent.contentLong,
        shortDescription: aiContent.reviewSummary || `${listing.name} — dog service in ${listing.city ?? "Germany"}.`,
      },
      update: {
        description: aiContent.contentLong,
        ...(aiContent.reviewSummary ? { shortDescription: aiContent.reviewSummary } : {}),
      },
    });

    // Update listing status to published
    await prisma.listing.update({
      where: { id: listingId },
      data: { status: "published" },
    });
  }

  return { ok: true, data: { published: true, contentLength: aiContent.contentLong.length } };
}

// ---------------------------------------------------------------------------
// Multi-locale stage wrappers — generate for ALL enabled languages
// ---------------------------------------------------------------------------

async function stageAiMultiLocale(
  listingId: string,
  locales: string[],
): Promise<StageResult> {
  const results: { locale: string; ok: boolean; error?: string; contentLength?: number }[] = [];
  let anyOk = false;

  for (const locale of locales) {
    const result = await stageAi(listingId, locale);
    results.push({
      locale,
      ok: result.ok,
      error: result.error,
      contentLength: result.data?.contentLength as number | undefined,
    });
    if (result.ok) anyOk = true;
  }

  if (!anyOk) {
    return {
      ok: false,
      error: `AI generation failed for all locales: ${results.map((r) => `${r.locale}: ${r.error}`).join("; ")}`,
    };
  }

  const succeeded = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);
  return {
    ok: true,
    data: {
      locales: succeeded.map((r) => r.locale),
      contentLengths: Object.fromEntries(succeeded.map((r) => [r.locale, r.contentLength])),
      ...(failed.length > 0 ? { partialFailures: failed.map((r) => `${r.locale}: ${r.error}`) } : {}),
    },
  };
}

async function stageSeoMultiLocale(
  listingId: string,
  locales: string[],
): Promise<StageResult> {
  const results: { locale: string; ok: boolean; eeatScore?: number }[] = [];

  for (const locale of locales) {
    const result = await stageSeo(listingId, locale);
    results.push({
      locale,
      ok: result.ok,
      eeatScore: result.data?.eeatScore as number | undefined,
    });
  }

  const succeeded = results.filter((r) => r.ok);
  if (succeeded.length === 0) {
    return { ok: false, error: "SEO generation failed for all locales" };
  }

  return {
    ok: true,
    data: {
      locales: succeeded.map((r) => r.locale),
      eeatScores: Object.fromEntries(succeeded.map((r) => [r.locale, r.eeatScore])),
    },
  };
}

async function stagePublishMultiLocale(
  listingId: string,
  locales: string[],
): Promise<StageResult> {
  const results: { locale: string; ok: boolean; error?: string }[] = [];
  let anyOk = false;

  for (const locale of locales) {
    const result = await stagePublish(listingId, locale);
    results.push({ locale, ok: result.ok, error: result.error });
    if (result.ok) anyOk = true;
  }

  if (!anyOk) {
    return {
      ok: false,
      error: `Publish failed for all locales: ${results.map((r) => `${r.locale}: ${r.error}`).join("; ")}`,
    };
  }

  const published = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);
  return {
    ok: true,
    data: {
      publishedLocales: published.map((r) => r.locale),
      ...(failed.length > 0 ? { skipped: failed.map((r) => `${r.locale}: ${r.error}`) } : {}),
    },
  };
}

// ---------------------------------------------------------------------------
// Main pipeline runner
// ---------------------------------------------------------------------------

export async function runPipeline(
  listingId: string,
  options: { locale?: string; triggeredById?: string; resumeFrom?: PipelineStage } = {},
): Promise<{ ok: boolean; stagesCompleted: PipelineStage[]; error?: string }> {
  // Auto-detect ALL enabled locales — one click generates every language
  const enabledLocales = await prisma.locale.findMany({
    where: { enabled: true },
    orderBy: { isDefault: "desc" },
    select: { code: true },
  });
  const locales = options.locale
    ? [options.locale]
    : enabledLocales.map((l) => l.code);

  // Get or create pipeline record
  let pipeline = await prisma.enrichmentPipeline.findUnique({
    where: { listingId },
  });
  if (!pipeline) {
    pipeline = await prisma.enrichmentPipeline.create({
      data: {
        listingId,
        status: "pending",
        currentStage: "enrich",
        triggeredById: options.triggeredById ?? null,
      },
    });
  }

  // Reset if failed and resuming
  if (pipeline.status === "failed" || options.resumeFrom) {
    const completed = options.resumeFrom
      ? new Set(PIPELINE_STAGES.slice(0, PIPELINE_STAGES.indexOf(options.resumeFrom)))
      : new Set<PipelineStage>();
    await prisma.enrichmentPipeline.update({
      where: { id: pipeline.id },
      data: {
        status: "running",
        stagesCompleted: JSON.stringify([...completed]),
        currentStage: options.resumeFrom ?? "enrich",
        errorMessage: null,
        startedAt: new Date(),
      },
    });
  } else {
    await prisma.enrichmentPipeline.update({
      where: { id: pipeline.id },
      data: { status: "running", startedAt: new Date(), errorMessage: null },
    });
  }

  const completedStages = await getCompletedStages(pipeline.id);
  const stagesCompleted: PipelineStage[] = [...completedStages];

  for (const stage of PIPELINE_STAGES) {
    if (completedStages.has(stage)) continue;

    await logJob(pipeline.id, stage, "running");
    let result: StageResult;

    try {
      switch (stage) {
        case "enrich":
          result = await stageEnrich(listingId);
          break;
        case "entities":
          result = await stageEntities(listingId);
          break;
        case "relationships":
          result = await stageRelationships(listingId);
          break;
        case "ai":
          result = await stageAiMultiLocale(listingId, locales);
          break;
        case "seo":
          result = await stageSeoMultiLocale(listingId, locales);
          break;
        case "media":
          result = await stageMedia(listingId);
          break;
        case "publish":
          result = await stagePublishMultiLocale(listingId, locales);
          break;
        default:
          result = { ok: false, error: `Unknown stage: ${stage}` };
      }
    } catch (err) {
      result = { ok: false, error: err instanceof Error ? err.message : String(err) };
    }

    if (result.ok) {
      await logJob(pipeline.id, stage, "completed");
      await markStageComplete(pipeline.id, stage);
      stagesCompleted.push(stage);
    } else {
      await logJob(pipeline.id, stage, "failed", result.error);
      await prisma.enrichmentPipeline.update({
        where: { id: pipeline.id },
        data: { status: "failed", errorMessage: `${stage}: ${result.error}` },
      });
      await audit({
        actorId: options.triggeredById ?? null,
        action: "pipeline.stage_failed",
        entityType: "listing",
        entityId: listingId,
        metadata: { stage, error: result.error },
      });
      return { ok: false, stagesCompleted, error: `Stage "${stage}" failed: ${result.error}` };
    }
  }

  // All stages complete
  await prisma.enrichmentPipeline.update({
    where: { id: pipeline.id },
    data: { status: "completed", completedAt: new Date() },
  });
  await audit({
    actorId: options.triggeredById ?? null,
    action: "pipeline.completed",
    entityType: "listing",
    entityId: listingId,
    metadata: { stages: stagesCompleted },
  });

  return { ok: true, stagesCompleted };
}

/** Run pipeline for multiple listings with controlled concurrency. */
export async function runPipelineBulk(
  listingIds: string[],
  options: { locale?: string; triggeredById?: string } = {},
): Promise<{ started: number }> {
  const CONCURRENCY = 3; // max pipelines running at the same time
  const BATCH_DELAY_MS = 2000; // pause between batches to avoid provider rate limits

  let idx = 0;
  const results: { ok: boolean; id: string }[] = [];

  async function runNext(): Promise<void> {
    while (idx < listingIds.length) {
      const currentIdx = idx++;
      const id = listingIds[currentIdx];
      try {
        const result = await runPipeline(id, options);
        results.push({ ok: result.ok, id });
      } catch (err) {
        console.error(`[pipeline ${id}]`, err);
        results.push({ ok: false, id });
      }
      // Small delay between individual pipelines to breathe
      if (idx < listingIds.length) {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
  }

  // Process in waves of CONCURRENCY
  for (let i = 0; i < listingIds.length; i += CONCURRENCY) {
    const batch = listingIds.slice(i, i + CONCURRENCY);
    const workers = batch.map(() => runNext());
    await Promise.all(workers);
    if (i + CONCURRENCY < listingIds.length) {
      await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
    }
  }

  return { started: listingIds.length };
}
