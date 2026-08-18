"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { slugify } from "@/lib/slug";

export async function saveCategory(input: {
  id?: string;
  type: "article" | "listing";
  translations: { locale: string; name: string; description?: string }[];
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const user = await requirePermission("settings.manage");
  const valid = input.translations.filter((t) => t.name.trim().length > 0);
  if (!valid.length) return { ok: false, error: "At least one translated name is required." };

  let categoryId = input.id;
  if (categoryId) {
    await prisma.category.update({
      where: { id: categoryId },
      data: { type: input.type },
    });
  } else {
    const cat = await prisma.category.create({ data: { type: input.type } });
    categoryId = cat.id;
  }

  for (const tr of valid) {
    const slug = slugify(tr.name);
    const conflict = await prisma.categoryTranslation.findFirst({
      where: { locale: tr.locale, slug, categoryId: { not: categoryId } },
    });
    if (conflict) {
      return { ok: false, error: `Slug "${slug}" already exists in locale ${tr.locale}.` };
    }
    await prisma.categoryTranslation.upsert({
      where: { categoryId_locale: { categoryId, locale: tr.locale } },
      create: {
        categoryId,
        locale: tr.locale,
        name: tr.name.trim(),
        slug,
        description: tr.description?.trim() || null,
      },
      update: {
        name: tr.name.trim(),
        slug,
        description: tr.description?.trim() || null,
      },
    });
  }

  await audit({
    actorId: user.id,
    action: input.id ? "category.updated" : "category.created",
    entityType: "category",
    entityId: categoryId,
  });
  return { ok: true, id: categoryId };
}

export async function deleteCategory(input: { id: string }): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePermission("settings.manage");
  const used = await Promise.all([
    prisma.listingCategory.count({ where: { categoryId: input.id } }),
    prisma.contentCategory.count({ where: { categoryId: input.id } }),
  ]);
  if (used[0] + used[1] > 0) {
    return { ok: false, error: "Category is assigned to content or listings — remove those first." };
  }
  await prisma.category.delete({ where: { id: input.id } });
  await audit({
    actorId: user.id,
    action: "category.deleted",
    entityType: "category",
    entityId: input.id,
  });
  return { ok: true };
}
