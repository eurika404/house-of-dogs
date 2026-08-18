import "server-only";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import { getBoolSetting } from "@/lib/settings";
import { upsertSeo } from "@/lib/seo";
import { resolveProvider, type ResolvedProvider } from "@/lib/ai/provider";
import * as prompts from "@/lib/ai/prompts";
import {
  ContentTranslationSchema,
  ImportedListingContentSchema,
  ListingBriefSchema,
  type ListingBrief,
  ListingContentSchema,
  ListingTranslationSchema,
  PageBriefSchema,
  PageContentSchema,
  TranslateBriefSchema,
  extractJson,
} from "@/lib/ai/types";
import { getDefaultLocale } from "@/lib/content";

// ---------------------------------------------------------------------------
// Job creation & dispatch
// ---------------------------------------------------------------------------

export async function createGenerationJob(params: {
  createdById: string;
  targetType: "listing" | "translation" | "page" | "import";
  brief: unknown;
  locales: string[];
}): Promise<{ jobId: string }> {
  const { providerName, model } = await resolveProvider();
  const job = await prisma.aiGenerationJob.create({
    data: {
      createdById: params.createdById,
      targetType: params.targetType,
      brief: JSON.stringify(params.brief ?? {}),
      locales: JSON.stringify(params.locales),
      provider: providerName,
      model,
    },
  });
  startJob(job.id);
  return { jobId: job.id };
}

/** Fire-and-forget processing. Runs in the Node process (dev / next start). */
export function startJob(jobId: string): void {
  setTimeout(() => {
    void processJob(jobId).catch((err) =>
      console.error(`[ai-job ${jobId}]`, err),
    );
  }, 0);
}

async function processJob(jobId: string): Promise<void> {
  const job = await prisma.aiGenerationJob.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "queued") return;

  await prisma.aiGenerationJob.update({
    where: { id: jobId },
    data: { status: "running", startedAt: new Date() },
  });

  let ok = 0;
  let failed = 0;
  let firstError: string | null = null;

  try {
    const { adapter } = await resolveProvider();
    const locales: string[] = JSON.parse(job.locales);

    if (job.targetType === "listing") {
      ({ ok, failed, firstError } = await runListingJob(job.id, job.createdById, adapter, locales));
    } else if (job.targetType === "translation") {
      ({ ok, failed, firstError } = await runTranslationJob(job.id, adapter, locales));
    } else if (job.targetType === "page") {
      ({ ok, failed, firstError } = await runPageJob(job.id, adapter, locales));
    } else if (job.targetType === "import") {
      ({ ok, failed, firstError } = await runImportJob(job.id, job.createdById, adapter, locales));
    } else {
      throw new Error(`Unknown target type: ${job.targetType}`);
    }

    const status =
      failed === 0 && ok > 0 ? "completed" : ok > 0 ? "partial" : "failed";
    await prisma.aiGenerationJob.update({
      where: { id: jobId },
      data: {
        status,
        errorMessage: firstError,
        completedAt: new Date(),
      },
    });
    await audit({
      actorId: job.createdById,
      action: "ai.job.finished",
      entityType: "ai_job",
      entityId: jobId,
      metadata: { status, ok, failed },
    });
  } catch (err) {
    await prisma.aiGenerationJob.update({
      where: { id: jobId },
      data: {
        status: "failed",
        errorMessage: err instanceof Error ? err.message : String(err),
        completedAt: new Date(),
      },
    });
  }
}

type JobResult = { ok: number; failed: number; firstError: string | null };

// ---------------------------------------------------------------------------
// Listing generation
// ---------------------------------------------------------------------------

async function runListingJob(
  jobId: string,
  createdById: string | null,
  adapter: ResolvedProvider["adapter"],
  locales: string[],
): Promise<JobResult> {
  const job = (await prisma.aiGenerationJob.findUnique({
    where: { id: jobId },
  }))!;
  const brief = ListingBriefSchema.parse(JSON.parse(job.brief));

  let ok = 0;
  let failed = 0;
  let firstError: string | null = null;
  let listingId: string | null = null;

  for (const locale of locales) {
    try {
      const { text, tokenUsage } = await adapter.generate({
        prompt: prompts.listingPrompt(brief, locale),
        system: prompts.SYSTEM_PROMPT,
        json: true,
      });
      const content = ListingContentSchema.parse(extractJson(text));

      if (!listingId) {
        listingId = await createListingFromBrief(brief, createdById);
      }

      await prisma.listingTranslation.upsert({
        where: { listingId_locale: { listingId, locale } },
        create: {
          listingId,
          locale,
          name: content.name,
          shortDescription: content.shortDescription,
          description: content.description,
        },
        update: {
          name: content.name,
          shortDescription: content.shortDescription,
          description: content.description,
        },
      });

      if (content.seoTitle || content.seoDescription) {
        await upsertSeo("listing", listingId, locale, {
          title: content.seoTitle,
          description: content.seoDescription,
        });
      }

      await prisma.aiGenerationOutput.create({
        data: {
          jobId,
          locale,
          entityType: "listing",
          entityId: listingId,
          status: "draft",
          output: JSON.stringify(content),
          tokenUsage: tokenUsage ?? null,
        },
      });
      ok++;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      firstError ??= message;
      failed++;
      await prisma.aiGenerationOutput.create({
        data: {
          jobId,
          locale,
          entityType: "listing",
          status: "failed",
          output: "{}",
          errorMessage: message.slice(0, 500),
        },
      });
    }
  }
  return { ok, failed, firstError };
}

async function createListingFromBrief(
  brief: ListingBrief,
  createdById: string | null,
): Promise<string> {
  // Prefer the clean name-based slug; fall back to name+city, then numbers.
  const candidates = [
    slugify(brief.name),
    slugify(`${brief.name} ${brief.city}`),
  ].filter((s) => s.length > 0);
  let slug = candidates[0];
  let fallbackIndex = 1;
  let suffix = 2;
  while (await prisma.listing.findUnique({ where: { slug } })) {
    if (fallbackIndex < candidates.length) {
      slug = candidates[fallbackIndex++];
    } else {
      slug = `${candidates[candidates.length - 1]}-${suffix++}`;
    }
  }
  const listing = await prisma.listing.create({
    data: {
      slug,
      name: brief.name,
      status: brief.initialStatus,
      ownerId: createdById,
      city: brief.city,
      region: brief.region || null,
      country: brief.country,
      website: brief.website || null,
      phone: brief.phone || null,
      email: brief.email || null,
      ...(brief.categoryIds.length
        ? {
            categories: {
              create: brief.categoryIds.map((categoryId) => ({ categoryId })),
            },
          }
        : {}),
    },
  });
  await audit({
    actorId: createdById,
    action: "listing.created_by_ai",
    entityType: "listing",
    entityId: listing.id,
    metadata: { slug: listing.slug, city: listing.city },
  });
  return listing.id;
}

// ---------------------------------------------------------------------------
// Translation (English → selected locales)
// ---------------------------------------------------------------------------

export async function countMissingTranslations(
  locale: string,
): Promise<{ articles: number; pages: number; listings: number }> {
  const def = await getDefaultLocale();
  const missingWhere = {
    status: { in: ["published", "scheduled"] as string[] },
    AND: [
      { translations: { some: { locale: def, status: "published" } } },
      { translations: { none: { locale } } },
    ],
  };
  const [articles, pages, listings] = await Promise.all([
    prisma.contentItem.count({
      where: { ...missingWhere, type: "article" },
    }),
    prisma.contentItem.count({
      where: { ...missingWhere, type: "page" },
    }),
    prisma.listing.count({
      where: {
        status: "published",
        AND: [
          { translations: { some: { locale: def } } },
          { translations: { none: { locale } } },
        ],
      },
    }),
  ]);
  return { articles, pages, listings };
}

async function runTranslationJob(
  jobId: string,
  adapter: ResolvedProvider["adapter"],
  locales: string[],
): Promise<JobResult> {
  const job = (await prisma.aiGenerationJob.findUnique({
    where: { id: jobId },
  }))!;
  const brief = TranslateBriefSchema.parse(JSON.parse(job.brief));
  const def = await getDefaultLocale();
  const targets = locales.filter((l) => l !== def);
  const autoPublish = await getBoolSetting("auto_publish_translations", false);

  let ok = 0;
  let failed = 0;
  let firstError: string | null = null;

  for (const locale of targets) {
    // ---- Articles & pages ----
    const contentTypes: string[] = [
      ...(brief.scope.articles ? ["article"] : []),
      ...(brief.scope.pages ? ["page"] : []),
    ];
    if (contentTypes.length) {
      const items = await prisma.contentItem.findMany({
        where: {
          type: { in: contentTypes },
          status: { in: ["published", "scheduled"] },
          ...(brief.itemIds.length ? { id: { in: brief.itemIds } } : {}),
          AND: [
            { translations: { some: { locale: def, status: "published" } } },
            { translations: { none: { locale } } },
          ],
        },
        include: { translations: { where: { locale: def, status: "published" } } },
        take: 50,
      });

      for (const item of items) {
        const source = item.translations[0];
        if (!source) continue;
        try {
          const { text, tokenUsage } = await adapter.generate({
            prompt: prompts.contentTranslationPrompt({
              locale,
              sourceLocale: def,
              kind: item.type as "article" | "page",
              title: source.title,
              excerpt: source.excerpt,
              body: source.body ?? "",
            }),
            system: prompts.SYSTEM_PROMPT,
            json: true,
          });
          const translated = ContentTranslationSchema.parse(extractJson(text));

          const translation = await prisma.contentTranslation.create({
            data: {
              contentItemId: item.id,
              locale,
              title: translated.title,
              slug: await uniqueContentSlug(translated.title, locale, item.id),
              excerpt: translated.excerpt ?? source.excerpt,
              body: translated.body,
              status: autoPublish ? "published" : "draft",
            },
          });
          await prisma.contentRevision.create({
            data: {
              translationId: translation.id,
              version: 1,
              snapshot: JSON.stringify(translation),
              createdById: job.createdById,
              changeNote: "AI translation draft",
            },
          });
          await prisma.aiGenerationOutput.create({
            data: {
              jobId,
              locale,
              entityType: "content",
              entityId: item.id,
              status: translation.status,
              output: JSON.stringify({
                kind: "content_translation",
                title: translated.title,
              }),
              tokenUsage: tokenUsage ?? null,
            },
          });
          ok++;
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          firstError ??= message;
          failed++;
          await prisma.aiGenerationOutput.create({
            data: {
              jobId,
              locale,
              entityType: "content",
              entityId: item.id,
              status: "failed",
              output: "{}",
              errorMessage: message.slice(0, 500),
            },
          });
        }
      }
    }

    // ---- Listings ----
    if (brief.scope.listings) {
      const listings = await prisma.listing.findMany({
        where: {
          status: "published",
          ...(brief.listingIds.length
            ? { id: { in: brief.listingIds } }
            : {}),
          AND: [
            { translations: { some: { locale: def } } },
            { translations: { none: { locale } } },
          ],
        },
        include: { translations: { where: { locale: def } } },
        take: 100,
      });

      for (const listing of listings) {
        const source = listing.translations[0];
        if (!source) continue;
        try {
          const { text, tokenUsage } = await adapter.generate({
            prompt: prompts.listingTranslationPrompt({
              locale,
              sourceLocale: def,
              name: source.name,
              shortDescription: source.shortDescription,
              description: source.description,
            }),
            system: prompts.SYSTEM_PROMPT,
            json: true,
          });
          const translated = ListingTranslationSchema.parse(extractJson(text));

          await prisma.listingTranslation.create({
            data: {
              listingId: listing.id,
              locale,
              name: translated.name,
              shortDescription: translated.shortDescription ?? null,
              description: translated.description ?? null,
            },
          });
          await prisma.aiGenerationOutput.create({
            data: {
              jobId,
              locale,
              entityType: "listing",
              entityId: listing.id,
              status: autoPublish ? "published" : "draft",
              output: JSON.stringify({
                kind: "listing_translation",
                name: translated.name,
              }),
              tokenUsage: tokenUsage ?? null,
            },
          });
          ok++;
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          firstError ??= message;
          failed++;
          await prisma.aiGenerationOutput.create({
            data: {
              jobId,
              locale,
              entityType: "listing",
              entityId: listing.id,
              status: "failed",
              output: "{}",
              errorMessage: message.slice(0, 500),
            },
          });
        }
      }
    }
  }
  return { ok, failed, firstError };
}

async function uniqueContentSlug(
  title: string,
  locale: string,
  contentItemId: string,
): Promise<string> {
  const base = slugify(title) || "untitled";
  let slug = base;
  let suffix = 2;
  // Slugs are unique per locale across all content; keep probing until free.
  while (
    await prisma.contentTranslation.findFirst({
      where: { locale, slug, contentItemId: { not: contentItemId } },
    })
  ) {
    slug = `${base}-${suffix++}`;
  }
  return slug;
}

// ---------------------------------------------------------------------------
// Bulk import (xlsx/csv data → AI-generated content)
// ---------------------------------------------------------------------------

type ImportBatchItem = {
  listingId: string;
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
};

async function runImportJob(
  jobId: string,
  createdById: string | null,
  adapter: ResolvedProvider["adapter"],
  locales: string[],
): Promise<JobResult> {
  const job = (await prisma.aiGenerationJob.findUnique({
    where: { id: jobId },
  }))!;
  const brief = JSON.parse(job.brief) as { batch: ImportBatchItem[] };

  let ok = 0;
  let failed = 0;
  let firstError: string | null = null;

  for (const item of brief.batch) {
    // Verify listing still exists
    const listing = await prisma.listing.findUnique({
      where: { id: item.listingId },
    });
    if (!listing) {
      failed++;
      continue;
    }

    // Generate or update each locale
    for (const locale of locales) {
      try {
        // Skip if a non-placeholder translation already exists and is not a draft stub
        const existing = await prisma.listingTranslation.findUnique({
          where: {
            listingId_locale: { listingId: listing.id, locale },
          },
        });
        // For non-default locales: skip if translation already exists with real content
        if (existing && locale !== "en" && existing.description && existing.description.length > 100) {
          ok++;
          continue;
        }

        const { text, tokenUsage } = await adapter.generate({
          prompt: prompts.importedListingPrompt(
            {
              name: item.name,
              city: item.city,
              region: item.region,
              category: item.category,
              address: item.address,
              website: item.website,
              phone: item.phone,
              email: item.email,
              rating: item.rating,
              ratingCount: item.ratingCount,
              services: item.services,
              attributes: item.attributes,
              existingDescription: item.existingDescription,
              temporarilyClosed: item.temporarilyClosed,
            },
            locale,
          ),
          system: prompts.SYSTEM_PROMPT,
          json: true,
        });
        const content = ImportedListingContentSchema.parse(extractJson(text));

        await prisma.listingTranslation.upsert({
          where: { listingId_locale: { listingId: listing.id, locale } },
          create: {
            listingId: listing.id,
            locale,
            name: content.name,
            shortDescription: content.shortDescription,
            description: content.description,
          },
          update: {
            name: content.name,
            shortDescription: content.shortDescription,
            description: content.description,
          },
        });

        // Save SEO metadata
        if (content.seoTitle || content.seoDescription) {
          await upsertSeo("listing", listing.id, locale, {
            title: content.seoTitle,
            description: content.seoDescription,
          });
        }

        // Save keywords as an attribute
        if (content.keywords?.length) {
          await prisma.listingAttribute.deleteMany({
            where: { listingId: listing.id, key: `keywords_${locale}` },
          });
          await prisma.listingAttribute.create({
            data: {
              listingId: listing.id,
              key: `keywords_${locale}`,
              value: content.keywords.join(", "),
            },
          });
        }

        await prisma.aiGenerationOutput.create({
          data: {
            jobId,
            locale,
            entityType: "listing",
            entityId: listing.id,
            status: "draft",
            output: JSON.stringify({
              name: content.name,
              keywords: content.keywords ?? [],
            }),
            tokenUsage: tokenUsage ?? null,
          },
        });
        ok++;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        firstError ??= `${item.name} (${locale}): ${message}`;
        failed++;
        await prisma.aiGenerationOutput.create({
          data: {
            jobId,
            locale,
            entityType: "listing",
            entityId: listing.id,
            status: "failed",
            output: "{}",
            errorMessage: message.slice(0, 500),
          },
        });
      }
    }
  }

  await audit({
    actorId: createdById,
    action: "ai.import_batch_finished",
    entityType: "ai_job",
    entityId: jobId,
    metadata: { ok, failed },
  });

  return { ok, failed, firstError };
}

// ---------------------------------------------------------------------------
// Core page generation (about, contact, privacy, terms, disclaimer)
// ---------------------------------------------------------------------------

async function runPageJob(
  jobId: string,
  adapter: ResolvedProvider["adapter"],
  locales: string[],
): Promise<JobResult> {
  const job = (await prisma.aiGenerationJob.findUnique({
    where: { id: jobId },
  }))!;
  const brief = PageBriefSchema.parse(JSON.parse(job.brief));
  const def = await getDefaultLocale();

  let ok = 0;
  let failed = 0;
  let firstError: string | null = null;

  for (const locale of locales) {
    try {
      const { text, tokenUsage } = await adapter.generate({
        prompt: prompts.pagePrompt(brief, locale),
        system: prompts.SYSTEM_PROMPT,
        json: true,
      });
      const content = PageContentSchema.parse(extractJson(text));

      // Find (or create) the page item via its default-locale translation slug.
      const existingItem = await prisma.contentItem.findFirst({
        where: {
          type: "page",
          translations: { some: { locale: def, slug: brief.pageSlug } },
        },
      });
      const item =
        existingItem ??
        (await prisma.contentItem.create({
          data: {
            type: "page",
            status: "draft",
            authorId: job.createdById,
          },
        }));

      const existingTranslation = await prisma.contentTranslation.findUnique({
        where: { contentItemId_locale: { contentItemId: item.id, locale } },
      });
      if (existingTranslation?.status === "published") {
        // Never overwrite published content — record as skipped success.
        await prisma.aiGenerationOutput.create({
          data: {
            jobId,
            locale,
            entityType: "content",
            entityId: item.id,
            pageSlug: brief.pageSlug,
            status: "draft",
            output: JSON.stringify({ skipped: "published translation exists" }),
          },
        });
        ok++;
        continue;
      }

      const translation = await prisma.contentTranslation.upsert({
        where: { contentItemId_locale: { contentItemId: item.id, locale } },
        create: {
          contentItemId: item.id,
          locale,
          title: content.title,
          slug: brief.pageSlug,
          excerpt: content.excerpt ?? null,
          body: content.body,
          status: "draft",
        },
        update: {
          title: content.title,
          excerpt: content.excerpt ?? null,
          body: content.body,
        },
      });
      if (content.seoTitle || content.seoDescription) {
        await upsertSeo("content", item.id, locale, {
          title: content.seoTitle,
          description: content.seoDescription,
        });
      }
      await prisma.aiGenerationOutput.create({
        data: {
          jobId,
          locale,
          entityType: "content",
          entityId: item.id,
          pageSlug: brief.pageSlug,
          status: "draft",
          output: JSON.stringify({ title: content.title }),
          tokenUsage: tokenUsage ?? null,
        },
      });
      void translation;
      ok++;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      firstError ??= message;
      failed++;
      await prisma.aiGenerationOutput.create({
        data: {
          jobId,
          locale,
          pageSlug: brief.pageSlug,
          status: "failed",
          output: "{}",
          errorMessage: message.slice(0, 500),
        },
      });
    }
  }
  return { ok, failed, firstError };
}
