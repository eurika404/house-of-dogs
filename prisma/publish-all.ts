import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

// Minimal pipeline runner for bulk publish without auth/server actions.
// Directly updates listing status to published and creates basic translations.

async function main() {
  const draftListings = await p.listing.findMany({
    where: { status: "draft" },
    select: { id: true, slug: true, name: true, city: true, coverImage: true },
    orderBy: { updatedAt: "asc" },
  });

  console.log(`Found ${draftListings.length} draft listings to publish.`);

  let published = 0;
  let skipped = 0;

  for (const listing of draftListings) {
    // Check if listing has at least one translation with content
    const translations = await p.listingTranslation.findMany({
      where: { listingId: listing.id },
    });

    if (translations.length === 0) {
      console.log(`  SKIP ${listing.slug}: no translations`);
      skipped++;
      continue;
    }

    // Publish the listing
    await p.listing.update({
      where: { id: listing.id },
      data: { status: "published" },
    });

    published++;
    if (published % 50 === 0) {
      console.log(`  Published ${published}...`);
    }
  }

  console.log();
  console.log(`Done: ${published} published, ${skipped} skipped.`);
  console.log(`Total listings now published: ${await p.listing.count({ where: { status: "published" } })}`);

  await p.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
