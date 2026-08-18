"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import { ImportRowSchema } from "@/lib/ai/types";
import { createGenerationJob } from "@/lib/ai/jobs";

/** Find or create a listing category by its English name. */
async function findOrCreateCategory(name: string): Promise<string | null> {
  const clean = name.trim();
  if (!clean) return null;

  const slug = slugify(clean);
  const existing = await prisma.categoryTranslation.findFirst({
    where: { locale: "en", slug },
    select: { categoryId: true },
  });
  if (existing) return existing.categoryId;

  const category = await prisma.category.create({ data: { type: "listing" } });
  await prisma.categoryTranslation.create({
    data: {
      categoryId: category.id,
      locale: "en",
      name: clean,
      slug,
    },
  });
  return category.id;
}

export type ImportResult = {
  ok: boolean;
  created: number;
  skipped: number;
  errors: string[];
  jobIds?: string[];
  categoriesCreated?: string[];
  error?: string;
};

/**
 * Bulk-import listings from parsed xlsx/csv rows.
 * Creates Listing records with base data, then queues AI generation jobs
 * to write SEO-optimized descriptions in the selected locales.
 */
export async function importListings(input: {
  rows: Record<string, unknown>[];
  locales: string[];
  categoryId?: string; // fallback for rows without their own category
  autoQueueAi: boolean;
  batchSize?: number;
}): Promise<ImportResult> {
  const user = await requirePermission("listing.create");

  const errors: string[] = [];
  let created = 0;
  let skipped = 0;
  const createdIds: string[] = [];
  const categoriesCreated: string[] = [];

  // Pre-resolve categories: map category name → category ID
  const categoryNameToId = new Map<string, string>();
  const uniqueCategories = [
    ...new Set(
      input.rows
        .map((r) => String(r.category ?? "").trim())
        .filter(Boolean),
    ),
  ];
  for (const catName of uniqueCategories) {
    try {
      const id = await findOrCreateCategory(catName);
      if (id) {
        categoryNameToId.set(catName, id);
        // Check if it was newly created
        const isNew = categoriesCreated.includes(catName);
        if (!isNew) {
          const existing = await prisma.categoryTranslation.count({
            where: { categoryId: id },
          });
          if (existing <= 1) categoriesCreated.push(catName);
        }
      }
    } catch {
      // Category creation failed — continue without it
    }
  }

  // Validate and process rows
  for (let i = 0; i < input.rows.length; i++) {
    try {
      const parsed = ImportRowSchema.safeParse(input.rows[i]);
      if (!parsed.success) {
        errors.push(`Row ${i + 1}: ${parsed.error.issues[0]?.message ?? "invalid"}`);
        continue;
      }
      const row = parsed.data;
      if (!row.name?.trim()) {
        skipped++;
        continue;
      }

      // Dedup: check by placeId first, then name+city
      let existing: { id: string } | null = null;
      if (row.placeId) {
        existing = await prisma.listing.findFirst({
          where: { attributes: { some: { key: "place_id", value: row.placeId } } },
          select: { id: true },
        });
      }
      if (!existing) {
        existing = await prisma.listing.findFirst({
          where: { name: row.name, city: row.city || undefined },
          select: { id: true },
        });
      }
      if (existing) {
        skipped++;
        continue;
      }

      // Generate unique slug
      const base = slugify(row.name) || "listing";
      let slug = base;
      let suffix = 2;
      while (await prisma.listing.findUnique({ where: { slug } })) {
        slug = `${base}-${suffix++}`;
      }

      // Parse services/attributes from JSON strings if they came as strings
      const services = Array.isArray(row.services) ? row.services : [];
      const attributes = Array.isArray(row.attributes) ? row.attributes : [];

      // Resolve category for this row: use row's own category, or fallback
      const rowCategoryName = String(row.category ?? "").trim();
      const resolvedCategoryId =
        categoryNameToId.get(rowCategoryName) ?? input.categoryId ?? undefined;

      const listing = await prisma.listing.create({
        data: {
          name: row.name.trim(),
          slug,
          status: "draft",
          ownerId: user.id,
          city: row.city?.trim() || null,
          region: row.region?.trim() || null,
          country: row.country || "Germany",
          address: row.address?.trim() || null,
          website: row.website?.trim() || null,
          phone: row.phone?.trim() || null,
          email: row.email?.trim() || null,
          latitude: row.latitude ?? null,
          longitude: row.longitude ?? null,
          coverImage: row.coverImage?.trim() || null,
          ...(resolvedCategoryId
            ? { categories: { create: { categoryId: resolvedCategoryId } } }
            : {}),
          // Store rich attributes
          attributes: {
            create: [
              ...(row.placeId ? [{ key: "place_id", value: row.placeId }] : []),
              ...(row.rating
                ? [{ key: "Google Rating", value: `${row.rating}/5 (${row.ratingCount ?? 0} reviews)` }]
                : []),
              ...(services.length
                ? [{ key: "Services", value: services.join(", ") }]
                : []),
              ...(attributes.length
                ? [{ key: "Attributes", value: attributes.join(", ") }]
                : []),
              ...(row.temporarilyClosed
                ? [{ key: "Status", value: "Temporarily closed" }]
                : []),
            ],
          },
          // Create a placeholder English translation (AI will fill it in)
          translations: {
            create: {
              locale: "en",
              name: row.name.trim(),
              shortDescription: row.existingDescription?.slice(0, 250) || `${row.name} — dog service in ${row.city || "Germany"}.`,
              description: row.existingDescription || "",
            },
          },
        },
      });
      createdIds.push(listing.id);
      created++;
    } catch (err) {
      errors.push(`Row ${i + 1}: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  }

  await audit({
    actorId: user.id,
    action: "listings.bulk_imported",
    entityType: "listing",
    metadata: {
      created,
      skipped,
      errors: errors.length,
      categoriesCreated,
    },
  });

  // Queue AI generation jobs in batches
  const jobIds: string[] = [];
  if (input.autoQueueAi && createdIds.length > 0 && input.locales.length > 0) {
    const batchSize = input.batchSize ?? 10;
    for (let i = 0; i < createdIds.length; i += batchSize) {
      const batch = createdIds.slice(i, i + batchSize);
      const batchRows = batch.map((id) => {
        const rowIndex = createdIds.indexOf(id);
        return { listingId: id, rowData: input.rows[rowIndex] };
      });
      const { jobId } = await createGenerationJob({
        createdById: user.id,
        targetType: "import",
        brief: {
          batch: batchRows.map((b) => ({
            listingId: b.listingId,
            name: String(b.rowData.name ?? ""),
            city: String(b.rowData.city ?? ""),
            region: String(b.rowData.region ?? ""),
            category: String(b.rowData.category ?? ""),
            address: String(b.rowData.address ?? ""),
            website: String(b.rowData.website ?? ""),
            phone: String(b.rowData.phone ?? ""),
            email: String(b.rowData.email ?? ""),
            rating: typeof b.rowData.rating === "number" ? b.rowData.rating : undefined,
            ratingCount: typeof b.rowData.ratingCount === "number" ? b.rowData.ratingCount : undefined,
            services: Array.isArray(b.rowData.services) ? b.rowData.services : [],
            attributes: Array.isArray(b.rowData.attributes) ? b.rowData.attributes : [],
            existingDescription: String(b.rowData.existingDescription ?? ""),
            temporarilyClosed: Boolean(b.rowData.temporarilyClosed),
          })),
        },
        locales: input.locales,
      });
      jobIds.push(jobId);
    }
  }

  return { ok: true, created, skipped, errors, jobIds, categoriesCreated };
}
