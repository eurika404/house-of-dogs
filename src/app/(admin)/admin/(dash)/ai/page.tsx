import { AiStudio, type JobRow } from "@/components/admin/AiStudio";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getEnabledLocales, getDefaultLocale } from "@/lib/content";
import { resolveProvider } from "@/lib/ai/provider";

export default async function AiStudioPage() {
  await requirePermission("ai.generate");

  const def = await getDefaultLocale();
  const [locales, catNames, jobRows, provider] = await Promise.all([
    getEnabledLocales(),
    prisma.categoryTranslation.findMany({
      where: { locale: def, category: { type: "listing" } },
      select: { categoryId: true, name: true },
    }),
    prisma.aiGenerationJob.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: { outputs: { orderBy: { createdAt: "asc" } } },
    }),
    resolveProvider(),
  ]);

  const jobs: JobRow[] = jobRows.map((job) => ({
    id: job.id,
    targetType: job.targetType,
    provider: job.provider,
    model: job.model,
    status: job.status,
    locales: job.locales,
    error: job.errorMessage,
    createdAt: job.createdAt.toISOString(),
    outputs: job.outputs.map((o) => ({
      id: o.id,
      locale: o.locale,
      entityType: o.entityType,
      entityId: o.entityId,
      status: o.status,
      errorMessage: o.errorMessage,
    })),
  }));

  return (
    <AiStudio
      locales={locales.map((l) => ({ code: l.code, nativeName: l.nativeName }))}
      defaultLocale={def}
      listingCategories={catNames.map((c) => ({ id: c.categoryId, name: c.name }))}
      jobs={jobs}
      provider={`${provider.providerName} (${provider.model})`}
    />
  );
}
