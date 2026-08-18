/**
 * House of Dogs — database seed.
 * Run with: npm run db:seed   (after npm run db:push)
 *
 * Self-contained on purpose: does not import src/lib modules that use
 * "server-only", so it can run directly under tsx.
 */
import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

async function main() {
  console.log("Seeding…");

  // ------------------------------------------------------------------ locales
  const locales = [
    { code: "en", name: "English", nativeName: "English", direction: "ltr", enabled: true, isDefault: true },
    { code: "de", name: "German", nativeName: "Deutsch", direction: "ltr", enabled: true, isDefault: false },
    { code: "fr", name: "French", nativeName: "Français", direction: "ltr", enabled: false, isDefault: false },
    { code: "es", name: "Spanish", nativeName: "Español", direction: "ltr", enabled: false, isDefault: false },
    { code: "tr", name: "Turkish", nativeName: "Türkçe", direction: "ltr", enabled: false, isDefault: false },
  ];
  for (const loc of locales) {
    await prisma.locale.upsert({ where: { code: loc.code }, update: loc, create: loc });
  }

  // ------------------------------------------------------------------- users
  const admin = await prisma.user.upsert({
    where: { email: "admin@houseofdogs.local" },
    update: {},
    create: {
      email: "admin@houseofdogs.local",
      displayName: "Site Admin",
      role: "owner",
      passwordHash: hashPassword("Admin123!"),
    },
  });
  const editor = await prisma.user.upsert({
    where: { email: "editor@houseofdogs.local" },
    update: {},
    create: {
      email: "editor@houseofdogs.local",
      displayName: "Erika Editor",
      role: "editor",
      passwordHash: hashPassword("Editor123!"),
    },
  });

  // ---------------------------------------------------------------- settings
  const settings: { key: string; value: string; locale?: string }[] = [
    { key: "site_name", value: "House of Dogs" },
    { key: "tagline", value: "Dog shelters across Germany, in one place" },
    {
      key: "meta_description",
      value:
        "Find dog shelters (Tierheime) across Germany. Search the directory, read adoption guides, and give a shelter dog a loving home.",
    },
    {
      key: "hero_title",
      value: "Find your future best friend at a German shelter",
    },
    {
      key: "hero_subtitle",
      value:
        "Search verified Tierheime across Germany, read adoption guides, and learn how to give a shelter dog a loving home.",
    },
    { key: "hero_title", value: "Finde deinen neuen besten Freund im deutschen Tierheim", locale: "de" },
    {
      key: "hero_subtitle",
      value:
        "Suche geprüfte Tierheime in ganz Deutschland, lies Adoptionsratgeber und erfahre, wie du einem Schutzhund ein Zuhause gibst.",
      locale: "de",
    },
    { key: "ai_provider", value: "mock" },
    { key: "auto_translate_on_publish", value: "true" },
    { key: "auto_publish_translations", value: "false" },
  ];
  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key_locale: { key: s.key, locale: s.locale ?? "" } },
      update: { value: s.value },
      create: { key: s.key, value: s.value, locale: s.locale ?? "" },
    });
  }

  // -------------------------------------------------------------- categories
  async function upsertCategory(
    type: "article" | "listing",
    translations: { locale: string; name: string; slug: string; description?: string }[],
  ): Promise<string> {
    const existing = await prisma.categoryTranslation.findFirst({
      where: { locale: translations[0].locale, slug: translations[0].slug },
      select: { categoryId: true },
    });
    if (existing) {
      const id = existing.categoryId;
      await prisma.category.update({ where: { id }, data: { type } });
      for (const t of translations) {
        await prisma.categoryTranslation.upsert({
          where: { categoryId_locale: { categoryId: id, locale: t.locale } },
          update: { name: t.name, slug: t.slug, description: t.description ?? null },
          create: { categoryId: id, ...t, description: t.description ?? null },
        });
      }
      return id;
    }
    const cat = await prisma.category.create({ data: { type } });
    for (const t of translations) {
      await prisma.categoryTranslation.create({
        data: { categoryId: cat.id, ...t, description: t.description ?? null },
      });
    }
    return cat.id;
  }

  const catShelter = await upsertCategory("listing", [
    { locale: "en", name: "Animal Shelter", slug: "animal-shelter", description: "Municipal and association-run animal shelters (Tierheime)." },
    { locale: "de", name: "Tierheim", slug: "tierheim", description: "Kommunale und vereinsgeführte Tierheime." },
  ]);
  const catRescue = await upsertCategory("listing", [
    { locale: "en", name: "Breed Rescue", slug: "breed-rescue", description: "Rescue organizations focused on specific breeds." },
    { locale: "de", name: "Rassen-Rettung", slug: "rassen-rettung", description: "Rettungsorganisationen für bestimmte Rassen." },
  ]);
  const catSanctuary = await upsertCategory("listing", [
    { locale: "en", name: "Sanctuary", slug: "sanctuary", description: "Long-term sanctuaries for animals that cannot be rehomed easily." },
    { locale: "de", name: "Schutzhof", slug: "schutzhof", description: "Langzeit-Schutzhöfe für Tiere, die schwer vermittelbar sind." },
  ]);
  const catFoster = await upsertCategory("listing", [
    { locale: "en", name: "Foster Network", slug: "foster-network", description: "Networks that place dogs with foster families." },
    { locale: "de", name: "Pflegenetzwerk", slug: "pflegenetzwerk", description: "Netzwerke, die Hunde in Pflegestellen vermitteln." },
  ]);

  const catAdoption = await upsertCategory("article", [
    { locale: "en", name: "Adoption Guides", slug: "adoption-guides" },
    { locale: "de", name: "Adoptionsratgeber", slug: "adoptionsratgeber" },
  ]);
  const catCare = await upsertCategory("article", [
    { locale: "en", name: "Dog Care", slug: "dog-care" },
    { locale: "de", name: "Hundepflege", slug: "hundepflege" },
  ]);
  const catStart = await upsertCategory("article", [
    { locale: "en", name: "Getting Started", slug: "getting-started" },
    { locale: "de", name: "Erste Schritte", slug: "erste-schritte" },
  ]);

  // ---------------------------------------------------------------- listings
  type ShelterSeed = {
    name: string;
    slug: string;
    city: string;
    region: string;
    lat: number;
    lng: number;
    verified?: boolean;
    featured?: boolean;
    status?: "published" | "pending_review" | "suspended";
    category: string;
    deName: string;
    shortEn: string;
    shortDe: string;
    descEn: string;
    descDe: string;
  };

  const shelterDescriptionEn = (name: string, city: string) =>
    `${name} is a non-profit animal shelter in ${city}, Germany. A team of permanent staff and volunteers cares for dogs of all ages and sizes — from lively puppies to calm seniors waiting for a second chance.\n\nEvery dog receives a veterinary check, vaccinations, and a microchip before adoption, and the team takes time to assess each dog's character so adopters get an honest picture of their future companion's needs.\n\nVisits are possible during opening hours, which are published by the shelter. If you are considering adopting from ${name}, get in touch directly to learn about dogs currently looking for homes, adoption requirements, and fees. Shelters in Germany are funded by donations, adoption fees, and memberships — every contribution helps.`;

  const shelterDescriptionDe = (name: string, city: string) =>
    `${name} ist ein gemeinnütziges Tierheim in ${city}. Ein Team aus Festangestellten und Ehrenamtlichen kümmert sich um Hunde jeden Alters — von verspielten Welpen bis zu ruhigen Senioren, die auf eine zweite Chance warten.\n\nJeder Hund wird vor der Vermittlung tierärztlich untersucht, geimpft und gechipt. Das Team nimmt sich Zeit, den Charakter jedes Hundes einzuschätzen, damit Adoptierende ein ehrliches Bild von den Bedürfnissen ihres künftigen Begleiters bekommen.\n\nBesuche sind während der vom Tierheim veröffentlichten Öffnungszeiten möglich. Wenn du bei ${name} adoptieren möchtest, melde dich direkt bei dem Team — es erzählt dir gerne, welche Hunde gerade ein Zuhause suchen, welche Voraussetzungen erfüllt sein müssen und welche Kosten anfallen. Tierheime in Deutschland finanzieren sich über Spenden, Adoptionsgebühren und Mitgliedsbeiträge — jeder Beitrag hilft.`;

  const shelters: ShelterSeed[] = [
    {
      name: "Tierheim Berlin", slug: "tierheim-berlin", city: "Berlin", region: "Berlin", lat: 52.52, lng: 13.4,
      verified: true, featured: true, category: catShelter, deName: "Tierheim Berlin",
      shortEn: "One of Germany's largest animal shelters, run by Tierschutzverein für Berlin und Umgebung.",
      shortDe: "Eines der größten Tierheime Deutschlands, geführt vom Tierschutzverein für Berlin und Umgebung.",
      descEn: shelterDescriptionEn("The Berlin shelter", "Berlin"),
      descDe: shelterDescriptionDe("Das Berliner Tierheim", "Berlin"),
    },
    {
      name: "Tierheim München", slug: "tierheim-muenchen", city: "München", region: "Bayern", lat: 48.14, lng: 11.58,
      verified: true, featured: true, category: catShelter, deName: "Tierheim München",
      shortEn: "The Munich animal shelter run by Tierschutzverein München e.V., caring for hundreds of animals.",
      shortDe: "Das Münchner Tierheim des Tierschutzvereins München e.V. versorgt hunderte Tiere.",
      descEn: shelterDescriptionEn("The Munich shelter", "Munich"),
      descDe: shelterDescriptionDe("Das Münchner Tierheim", "München"),
    },
    {
      name: "Tierheim Hamburg", slug: "tierheim-hamburg", city: "Hamburg", region: "Hamburg", lat: 53.55, lng: 9.99,
      verified: true, category: catShelter, deName: "Tierheim Hamburg",
      shortEn: "Hamburg's shelter run by the Tierschutzverein für Hamburg und Umgebung.",
      shortDe: "Das Hamburger Tierheim des Tierschutzvereins für Hamburg und Umgebung.",
      descEn: shelterDescriptionEn("The Hamburg shelter", "Hamburg"),
      descDe: shelterDescriptionDe("Das Hamburger Tierheim", "Hamburg"),
    },
    {
      name: "Tierheim Frankfurt", slug: "tierheim-frankfurt", city: "Frankfurt am Main", region: "Hessen", lat: 50.11, lng: 8.68,
      verified: true, featured: true, category: catShelter, deName: "Tierheim Frankfurt",
      shortEn: "Frankfurt's animal shelter, one of the oldest in the region, run by the local animal welfare association.",
      shortDe: "Das Frankfurter Tierheim, eines der ältesten der Region, geführt vom örtlichen Tierschutzverein.",
      descEn: shelterDescriptionEn("The Frankfurt shelter", "Frankfurt am Main"),
      descDe: shelterDescriptionDe("Das Frankfurter Tierheim", "Frankfurt am Main"),
    },
    {
      name: "Tierheim Köln", slug: "tierheim-koeln", city: "Köln", region: "Nordrhein-Westfalen", lat: 50.94, lng: 6.96,
      category: catShelter, deName: "Tierheim Köln",
      shortEn: "Cologne's animal shelter caring for dogs, cats, and small animals in the Rhineland.",
      shortDe: "Das Kölner Tierheim kümmert sich um Hunde, Katzen und Kleintiere im Rheinland.",
      descEn: shelterDescriptionEn("The Cologne shelter", "Cologne"),
      descDe: shelterDescriptionDe("Das Kölner Tierheim", "Köln"),
    },
    {
      name: "Tierheim Dortmund", slug: "tierheim-dortmund", city: "Dortmund", region: "Nordrhein-Westfalen", lat: 51.51, lng: 7.46,
      category: catShelter, deName: "Tierheim Dortmund",
      shortEn: "Dortmund's shelter in the Ruhr region, rehoming dogs and other animals.",
      shortDe: "Das Dortmunder Tierheim im Ruhrgebiet vermittelt Hunde und andere Tiere.",
      descEn: shelterDescriptionEn("The Dortmund shelter", "Dortmund"),
      descDe: shelterDescriptionDe("Das Dortmunder Tierheim", "Dortmund"),
    },
    {
      name: "Tierheim Leipzig", slug: "tierheim-leipzig", city: "Leipzig", region: "Sachsen", lat: 51.34, lng: 12.37,
      verified: true, category: catShelter, deName: "Tierheim Leipzig",
      shortEn: "Leipzig's animal shelter, run by the local Tierschutzverein.",
      shortDe: "Das Leipziger Tierheim, geführt vom örtlichen Tierschutzverein.",
      descEn: shelterDescriptionEn("The Leipzig shelter", "Leipzig"),
      descDe: shelterDescriptionDe("Das Leipziger Tierheim", "Leipzig"),
    },
    {
      name: "Tierheim Dresden", slug: "tierheim-dresden", city: "Dresden", region: "Sachsen", lat: 51.05, lng: 13.74,
      category: catShelter, deName: "Tierheim Dresden",
      shortEn: "Dresden's animal shelter serving Saxony's capital.",
      shortDe: "Das Dresdner Tierheim für die sächsische Landeshauptstadt.",
      descEn: shelterDescriptionEn("The Dresden shelter", "Dresden"),
      descDe: shelterDescriptionDe("Das Dresdner Tierheim", "Dresden"),
    },
    {
      name: "Tierheim Hannover", slug: "tierheim-hannover", city: "Hannover", region: "Niedersachsen", lat: 52.37, lng: 9.73,
      featured: true, status: "pending_review", category: catShelter, deName: "Tierheim Hannover",
      shortEn: "Hanover's animal shelter — awaiting editorial review before publication.",
      shortDe: "Das Hannoversche Tierheim — wartet auf die redaktionelle Prüfung.",
      descEn: shelterDescriptionEn("The Hanover shelter", "Hanover"),
      descDe: shelterDescriptionDe("Das Hannoversche Tierheim", "Hannover"),
    },
    {
      name: "Tierheim Nürnberg", slug: "tierheim-nuernberg", city: "Nürnberg", region: "Bayern", lat: 49.45, lng: 11.08,
      status: "suspended", category: catRescue, deName: "Tierheim Nürnberg",
      shortEn: "Nuremberg shelter entry — currently suspended pending data verification.",
      shortDe: "Nürnberger Tierheim-Eintrag — derzeit ausgesetzt, bis die Daten geprüft sind.",
      descEn: shelterDescriptionEn("The Nuremberg shelter", "Nuremberg"),
      descDe: shelterDescriptionDe("Das Nürnberger Tierheim", "Nürnberg"),
    },
  ];

  for (const s of shelters) {
    const existing = await prisma.listing.findUnique({ where: { slug: s.slug } });
    if (existing) continue;
    const listing = await prisma.listing.create({
      data: {
        name: s.name,
        slug: s.slug,
        status: s.status ?? "published",
        ownerId: admin.id,
        city: s.city,
        region: s.region,
        country: "Germany",
        latitude: s.lat,
        longitude: s.lng,
        verified: s.verified ?? false,
        featured: s.featured ?? false,
        categories: { create: { categoryId: s.category } },
        translations: {
          create: [
            {
              locale: "en",
              name: s.name,
              shortDescription: s.shortEn,
              description: s.descEn,
            },
            {
              locale: "de",
              name: s.deName,
              shortDescription: s.shortDe,
              description: s.descDe,
            },
          ],
        },
      },
    });
    await prisma.seoMetadata.create({
      data: {
        entityType: "listing",
        entityId: listing.id,
        locale: "en",
        title: `${s.name} — Dog Shelter in ${s.city}`,
        description: s.shortEn,
      },
    });
  }

  // ---------------------------------------------------------------- articles
  type ArticleSeed = {
    titleEn: string;
    slugEn: string;
    excerptEn: string;
    bodyEn: string;
    categoryId: string;
    publishedDaysAgo: number;
    de?: { title: string; slug: string; excerpt: string; body: string };
  };

  const articles: ArticleSeed[] = [
    {
      titleEn: "How to Adopt a Dog from a German Tierheim",
      slugEn: "how-to-adopt-a-dog-from-a-german-tierheim",
      excerptEn:
        "Step by step through the German shelter adoption process: the inquiry, the visit, the interview, and the settling-in period.",
      categoryId: catAdoption,
      publishedDaysAgo: 21,
      de: {
        title: "So adoptierst du einen Hund aus dem deutschen Tierheim",
        slug: "so-adoptierst-du-einen-hund-aus-dem-tierheim",
        excerpt:
          "Schritt für Schritt durch den Adoptionsprozess im Tierheim: Anfrage, Besuch, Gespräch und Eingewöhnungszeit.",
        body: `Adopting a dog from a German shelter (Tierheim) is a well-structured process — and knowing what to expect makes it much less stressful for you and the dog.\n\n## 1. Find shelters near you\nBrowse our [shelter directory](/de/directory) and shortlist the Tierheime within traveling distance. Most shelters publish their dogs online, but availability changes weekly — treat the listings as a first impression.\n\n## 2. Ask about available dogs\nCall or email the shelter before visiting. Tell them about your living situation, working hours, and experience with dogs. Good shelters match dogs to lifestyles, so honest answers save everyone time.\n\n## 3. Visit and meet the dogs\nVisits happen during published opening hours. Plan enough time: you will usually walk a dog under supervision and talk to staff who know the animal's history.\n\n## 4. The adoption interview\nThe shelter will ask about your home, garden or yard, family members, existing pets, and plans for walks, vacations, and emergencies. Some shelters do a home check. This is not bureaucracy for its own sake — it protects the dog.\n\n## 5. Adoption fee and paperwork\nYou will sign an adoption contract and pay an adoption fee, which typically covers vaccinations, microchipping, and neutering where applicable. Keep the paperwork — it is also proof of ownership.\n\n## 6. The settling-in period\nMost contracts include follow-up contact. Give your new dog time to decompress — see our guide to the first week home.\n\nAdopting takes patience, but German shelters invest heavily in good matches. Take the process seriously and you will likely gain a wonderful companion.`,
      },
      bodyEn: `Adopting a dog from a German shelter (Tierheim) is a well-structured process — and knowing what to expect makes it much less stressful for you and the dog.\n\n## 1. Find shelters near you\nBrowse our [shelter directory](/en/directory) and shortlist the Tierheime within traveling distance. Most shelters publish their dogs online, but availability changes weekly — treat the listings as a first impression.\n\n## 2. Ask about available dogs\nCall or email the shelter before visiting. Tell them about your living situation, working hours, and experience with dogs. Good shelters match dogs to lifestyles, so honest answers save everyone time.\n\n## 3. Visit and meet the dogs\nVisits happen during published opening hours. Plan enough time: you will usually walk a dog under supervision and talk to staff who know the animal's history.\n\n## 4. The adoption interview\nThe shelter will ask about your home, garden or yard, family members, existing pets, and plans for walks, vacations, and emergencies. Some shelters do a home check. This is not bureaucracy for its own sake — it protects the dog.\n\n## 5. Adoption fee and paperwork\nYou will sign an adoption contract and pay an adoption fee, which typically covers vaccinations, microchipping, and neutering where applicable. Keep the paperwork — it is also proof of ownership.\n\n## 6. The settling-in period\nMost contracts include follow-up contact. Give your new dog time to decompress — see our guide to the first week home.\n\nAdopting takes patience, but German shelters invest heavily in good matches. Take the process seriously and you will likely gain a wonderful companion.`,
    },
    {
      titleEn: "Your First Week Home with a Rescue Dog",
      slugEn: "first-week-home-with-a-rescue-dog",
      excerptEn:
        "The 3-3-3 rule, first-night advice, and how to set boundaries without overwhelming your new shelter dog.",
      categoryId: catStart,
      publishedDaysAgo: 14,
      de: {
        title: "Die erste Woche zu Hause mit einem Schutzhund",
        slug: "die-erste-woche-mit-einem-schutzhund",
        excerpt:
          "Die 3-3-3-Regel, Tipps für die erste Nacht und wie du Grenzen setzt, ohne deinen neuen Hund zu überfordern.",
        body: `Die ersten Tage und Wochen entscheiden, wie sicher sich dein neuer Hund bei dir fühlt. Orientierung gibt die sogenannte **3-3-3-Regel**: 3 Tage Dekompression, 3 Wochen Eingewöhnung, 3 Monate bis das Hund wirklich „angekommen" ist.\n\n## Die ersten 3 Tage\nDein Hund ist wahrscheinlich überwältigt und ruhiger (oder angespannter) als sein wahres Ich. Erzwinge nichts:\n\n- Halte die Reizbelastung gering — keine Besuchsgruppen, keine Stadtspaziergänge\n- Feste, kurze Routinen für Futter, Gassi und Ruhe\n- Lass den Hund den Raum und die Familie in seinem Tempo erkunden\n\n## Die ersten 3 Wochen\nJetzt zeigt sich der echte Charakter — manchmal inklusive Grenzen wie Leinenzerren oder Alleinbleib-Problemen. Bleib ruhig und konsequent:\n\n- Trainiere kurze Einheiten mit positiver Verstärkung\n- Führe Regeln ein, die für alle Familienmitglieder gleich gelten\n- Beobachte, was dem Hund Sicherheit gibt\n\n## Die ersten 3 Monate\nVertrauen wächst. Viele Hunde zeigen erst jetzt ihre volle Persönlichkeit. Feiere kleine Fortschritte und hol dir bei hartnäckigen Problemen Hilfe von einer Trainerin oder einem Trainer mit Erfahrung mit Schutzhunden.\n\nMit Geduld und Vorhersehbarkeit wird aus einem unsichern Neuling ein entspannter Familienhund.`,
      },
      bodyEn: `The first days and weeks set the tone for your new relationship. Rescue workers often describe it with the **3-3-3 rule**: 3 days to decompress, 3 weeks to learn your routine, 3 months to truly feel at home.\n\n## The first 3 days\nYour dog is likely overwhelmed — and may seem calmer (or more tense) than their true self. Don't force anything:\n\n- Keep stimulation low: no visitor crowds, no busy city walks\n- Stick to short, predictable routines for food, walks, and rest\n- Let the dog explore the home and family at their own pace\n\n## The first 3 weeks\nNow the real personality emerges — sometimes including challenges like pulling on the leash or struggling when left alone. Stay calm and consistent:\n\n- Train in short sessions with positive reinforcement\n- Introduce rules that every family member follows equally\n- Watch for what gives your dog confidence and repeat it\n\n## The first 3 months\nTrust deepens. Many dogs only show their full personality after a couple of months. Celebrate small wins, and for persistent problems get help from a trainer experienced with rescue dogs.\n\nWith patience and predictability, a nervous newcomer becomes a relaxed family dog.`,
    },
    {
      titleEn: "What Adoption Fees at German Shelters Cover",
      slugEn: "what-adoption-fees-cover",
      excerptEn:
        "Why German Tierheime charge adoption fees, what the fee usually includes, and why it is money well spent.",
      categoryId: catAdoption,
      publishedDaysAgo: 9,
      bodyEn: `If you adopt from a German Tierheim you will pay an adoption fee (Adoptionsgebühr). It usually ranges roughly from €150 to €500 depending on the shelter, the dog's age, and the veterinary care already provided. Here is what stands behind that number.\n\n## What the fee typically includes\n\n- Initial veterinary examination and treatment of visible health issues\n- Core vaccinations\n- Microchipping (required for dog registration in Germany)\n- Deworming and parasite treatment\n- Neutering, where age and health allow\n\n## Why shelters charge at all\nGerman shelters are mostly funded by donations, membership fees, and bequests — adoption fees are a small but steady income. More importantly, a fee signals commitment: experience shows that dogs adopted “for free" are more likely to be returned.\n\n## The fee is not a purchase price\nYou are not buying a product; you are contributing to the next rescue. The costs of taking in a stray or surrendered dog regularly exceed the adoption fee — emergency surgeries alone can cost a shelter thousands of euros.\n\n## Budget beyond the fee\nPlan for the real cost of dog ownership: insurance, taxes (Hundesteuer), food, equipment, and routine vet visits. Germany's dog ownership costs commonly run to €1,000–€2,000 per year.\n\nPaying an adoption fee is not just fair to the shelter — it is the first investment in a healthy start with your new dog.`,
    },
    {
      titleEn: "Puppy or Adult? Choosing the Right Shelter Dog",
      slugEn: "puppy-or-adult-choosing-the-right-shelter-dog",
      excerptEn:
        "Puppies are adorable — but adult shelter dogs have hidden advantages. An honest comparison to help you decide.",
      categoryId: catCare,
      publishedDaysAgo: 5,
      bodyEn: `Walking past the puppy kennel at a Tierheim is hard. But before you fall for the youngest face, take an honest look at what each age group needs.\n\n## What puppies demand\n\n- **Time.** House training, socialization, and alone-training fill the first year.\n- **Consistency.** Everyone in the household must follow the same rules.\n- **Cost.** Vaccination series, neutering later, puppy classes, and the damage phase.\n\n## What adult dogs offer\n\n- Their personality is visible: what you see is close to what you get.\n- Most are already house-trained and know basic manners.\n- Energy level, size, and coat are known quantities — no 8 kg “lap dog" turning into 35 kg of muscle.\n\n## Seniors deserve a mention\nOlder dogs are often calm, grateful companions — and many shelters place them with reduced or waived fees. A senior adoption is rarely regretted by people who can offer a soft landing.\n\n## The honest checklist\n\n1. How many hours is the dog alone per day, honestly?\n2. Can you commit to training a puppy for 12+ months?\n3. Does your housing situation allow the dog's *adult* size?\n4. Are all family members on board?\n\nThe right age is the one that fits your real life — and adult shelter dogs fit more lives than people expect.`,
    },
    {
      titleEn: "Visiting a Tierheim: What to Expect and How to Prepare",
      slugEn: "visiting-a-tierheim-what-to-expect",
      excerptEn:
        "Opening hours, walk-in vs. appointments, questions to ask, and etiquette that shelter staff appreciate.",
      categoryId: catStart,
      publishedDaysAgo: 2,
      bodyEn: `A shelter visit is exciting — and a little preparation makes it productive for you, the staff, and above all the dogs.\n\n## Before you go\n\n- Check the shelter's website or call for current **opening hours** — many Tierheime only allow visits at fixed times.\n- Read their adoption requirements in advance (fenced garden, no small children, etc.).\n- Think about your daily routine so you can describe it honestly.\n\n## What a visit looks like\nMost shelters start with a conversation: your experience, your home, your ideas. Then staff suggest dogs that might fit — not necessarily the one you pointed at online. You will usually meet the dog in a fenced area or on a walk, with a handler present.\n\n## Good questions to ask\n\n- Why is this dog at the shelter?\n- How does the dog react to other dogs, strangers, children?\n- Are there known health or behavioral issues?\n- What does the dog need in the first weeks?\n\n## Etiquette\n\n- Don't feed or touch dogs without asking.\n- Keep children close and calm.\n- Understand that "not a match" from staff is protection, not rejection.\n- If you cannot adopt, ask about volunteering, fostering, or donations.\n\nShelter staff match hundreds of dogs a year — treat them as the experts they are, and your visit will bring you a step closer to the right dog.`,
    },
  ];

  for (const a of articles) {
    const existing = await prisma.contentTranslation.findFirst({
      where: { locale: "en", slug: a.slugEn },
    });
    if (existing) continue;
    const item = await prisma.contentItem.create({
      data: {
        type: "article",
        status: "published",
        authorId: editor.id,
        publishedAt: daysAgo(a.publishedDaysAgo),
        categories: { create: { categoryId: a.categoryId } },
        translations: {
          create: [
            {
              locale: "en",
              title: a.titleEn,
              slug: a.slugEn,
              excerpt: a.excerptEn,
              body: a.bodyEn,
              status: "published",
            },
            ...(a.de
              ? [
                  {
                    locale: "de",
                    title: a.de.title,
                    slug: a.de.slug,
                    excerpt: a.de.excerpt,
                    body: a.de.body,
                    status: "published" as const,
                  },
                ]
              : []),
          ],
        },
      },
    });
    // v1 revisions for the editor's revision history
    const translations = await prisma.contentTranslation.findMany({
      where: { contentItemId: item.id },
    });
    for (const tr of translations) {
      await prisma.contentRevision.create({
        data: {
          translationId: tr.id,
          version: 1,
          snapshot: JSON.stringify(tr),
          createdById: editor.id,
          changeNote: "Initial version (seed)",
        },
      });
    }
  }

  // ------------------------------------------------------------------- pages
  type PageSeed = {
    slug: string;
    titleEn: string;
    bodyEn: string;
    de?: { title: string; body: string };
  };

  const pages: PageSeed[] = [
    {
      slug: "about",
      titleEn: "About House of Dogs",
      bodyEn: `House of Dogs is an independent directory of dog shelters in Germany. Our goal is simple: make it easier for people to find their local Tierheim, understand how adoption works, and give a shelter dog a loving home.\n\n## What we do\n\n- Maintain a searchable directory of animal shelters across Germany\n- Publish practical, honest guides about adoption and life with a rescue dog\n- Help shelters of any size become discoverable — listings are free, forever\n\n## Our principles\n\n- **Adoption first.** Around 100,000 animals wait in German shelters each year.\n- **Facts over sentiment.** We publish verified shelter information, not rumors.\n- **Free for shelters.** Shelters do good on tight budgets; we will never charge them.\n\n## How listings are maintained\nOur team reviews every listing before publication and updates information when shelters tell us about changes. Spot something wrong? Use the “report" link on any shelter page.\n\nHouse of Dogs is reader-supported and not affiliated with any single shelter or association.`,
      de: {
        title: "Über House of Dogs",
        body: `House of Dogs ist ein unabhängiges Verzeichnis für Hundetierheime in Deutschland. Unser Ziel ist einfach: Menschen sollen ihr Tierheim in der Nähe finden, den Adoptionsprozess verstehen und einem Schutzhund ein liebevolles Zuhause geben.\n\n## Was wir tun\n\n- Ein durchsuchbares Verzeichnis von Tierheimen in ganz Deutschland pflegen\n- Praxisnahe, ehrliche Ratgeber zu Adoption und Leben mit einem Rettungshund veröffentlichen\n- Tierheimen jeder Größe Sichtbarkeit geben — Einträge sind dauerhaft kostenlos\n\n## Unsere Prinzipien\n\n- **Adoption zuerst.** Jedes Jahr warten rund 100.000 Tiere in deutschen Tierheimen.\n- **Fakten statt Kitsch.** Wir veröffentlichen geprüfte Tierheim-Informationen.\n- **Kostenlos für Tierheime.** Tierheime arbeiten mit knappen Budgets — wir belasten sie nie.\n\n## Wie Einträge gepflegt werden\nUnser Team prüft jeden Eintrag vor der Veröffentlichung und aktualisiert Informationen, wenn Tierheime uns über Änderungen informieren. Siehst du einen Fehler? Nutze den „Melden"-Link auf jeder Tierheim-Seite.\n\nHouse of Dogs wird von Lesern unterstützt und ist keinem einzelnen Tierheim oder Verband angeschlossen.`,
      },
    },
    {
      slug: "contact",
      titleEn: "Contact",
      bodyEn: `We read every message.\n\n## For readers\nQuestions about adoption, a shelter listing, or feedback on our guides: **hello@houseofdogs.example**\n\n## For shelters\nWant your Tierheim listed, updated, or removed? Write to **listings@houseofdogs.example** with your shelter's name, city, and (ideally) a link to your official website or registration. Listings are free.\n\n## For partnerships & press\n**press@houseofdogs.example**\n\nWe usually reply within two working days. Note: we are not a shelter ourselves and cannot help with individual animal emergencies — please contact your local Tierheim directly.`,
    },
    {
      slug: "privacy",
      titleEn: "Privacy Policy",
      bodyEn: `> This template policy must be reviewed and completed before production use.\n\n## 1. Responsibility\nHouse of Dogs (the “website operator"). Contact: hello@houseofdogs.example.\n\n## 2. Data we process\n\n- **Server logs** (IP address, browser, timestamp) for security and operation.\n- **Contact messages** you send us by email.\n- No analytics or tracking cookies are set by default.\n\n## 3. Legal basis\nProcessing occurs under Art. 6(1)(f) GDPR (legitimate interest in operating the site) and, for email correspondence, Art. 6(1)(b) GDPR.\n\n## 4. Your rights\nYou have rights of access, rectification, erasure, restriction, data portability, and objection (Art. 15–21 GDPR), plus the right to complain to a supervisory authority.\n\n## 5. External links\nShelter listings link to third-party websites; their privacy policies apply there.`,
    },
    {
      slug: "terms",
      titleEn: "Terms of Use",
      bodyEn: `> This template must be reviewed before production use.\n\n## 1. Scope\nThese terms govern the use of the House of Dogs website.\n\n## 2. Nature of the directory\nListing information is compiled with care but provided “as is". Shelter data (opening hours, contacts, availability of dogs) can change at any time — always confirm with the shelter before visiting.\n\n## 3. No adoption relationship\nHouse of Dogs is not a party to any adoption contract between you and a shelter.\n\n## 4. Liability\nWe are liable without limitation only for intent and gross negligence, and otherwise only for breach of essential contractual obligations, within the limits of German law.\n\n## 5. Governing law\nGerman law applies.`,
    },
    {
      slug: "disclaimer",
      titleEn: "Disclaimer",
      bodyEn: `> Template — review before production use.\n\n## Shelter information\nDirectory entries are maintained with reasonable care. We cannot guarantee completeness or current accuracy of opening hours, contact data, or adoption availability.\n\n## Guides and health topics\nOur articles are general information, not veterinary or legal advice. For your dog's health, consult a veterinarian.\n\n## External links\nWe are not responsible for the content of linked external websites.`,
    },
  ];

  for (const p of pages) {
    const existing = await prisma.contentTranslation.findFirst({
      where: { locale: "en", slug: p.slug },
    });
    if (existing) continue;
    await prisma.contentItem.create({
      data: {
        type: "page",
        status: "published",
        authorId: admin.id,
        publishedAt: daysAgo(30),
        translations: {
          create: [
            { locale: "en", title: p.titleEn, slug: p.slug, body: p.bodyEn, status: "published" },
            ...(p.de
              ? [
                  {
                    locale: "de",
                    title: p.de.title,
                    slug: p.slug,
                    body: p.de.body,
                    status: "published" as const,
                  },
                ]
              : []),
          ],
        },
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin login:    admin@houseofdogs.local / Admin123!");
  console.log("Editor login:   editor@houseofdogs.local / Editor123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
