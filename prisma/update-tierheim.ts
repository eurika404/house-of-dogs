import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

const descEn = (name: string, city: string) =>
  `${name} in ${city} offers professional dog care services including day care, boarding, and supervised activities for dogs of all ages. The experienced team provides a safe, caring environment where dogs receive individual attention and structured routines.\n\nServices include supervised group play, individual care, feeding according to owner instructions, and safe indoor and outdoor spaces. The facility is designed to keep dogs comfortable, engaged, and well-cared for throughout their stay.\n\nContact ${name} directly to learn about availability, pricing, and how your dog can benefit from professional care in a trusted environment.`;

const descDe = (name: string, city: string) =>
  `${name} in ${city} bietet professionelle Hundebetreuung inklusive Tagesbetreuung, Pension und beaufsichtigten Aktivitäten für Hunde jeden Alters. Das erfahrene Team sorgt für eine sichere und liebevolle Umgebung, in der Hunde individuelle Aufmerksamkeit und strukturierte Routinen erhalten.\n\nZum Angebot gehören beaufsichtigte Gruppenaktivitäten, individuelle Betreuung, Fütterung nach Anweisung der Besitzer sowie sichere Innen- und Außenbereiche. Die Einrichtung ist darauf ausgelegt, dass sich Hunde während ihres Aufenthalts wohlfühlen.\n\nKontaktiere ${name} direkt, um mehr über Verfügbarkeit, Preise und Leistungen zu erfahren.`;

const shortEn = (name: string, city: string) =>
  `${name} in ${city} — professional dog care services including day care, boarding, and supervised activities.`;

const shortDe = (name: string, city: string) =>
  `${name} in ${city} — professionelle Hundebetreuung mit Tagesbetreuung, Pension und Aktivitäten.`;

async function main() {
  const listings = await p.listing.findMany({
    where: { slug: { startsWith: "tierheim-" } },
    select: { id: true, name: true, city: true, translations: true },
  });

  for (const listing of listings) {
    const city = listing.city ?? "Germany";
    for (const tr of listing.translations) {
      const isDe = tr.locale === "de";
      await p.listingTranslation.update({
        where: { id: tr.id },
        data: {
          shortDescription: isDe ? shortDe(listing.name, city) : shortEn(listing.name, city),
          description: isDe ? descDe(listing.name, city) : descEn(listing.name, city),
        },
      });
    }
    console.log("Updated:", listing.name);
  }

  console.log(`Updated ${listings.length} Tierheim listings to dog care perspective.`);
  await p.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
