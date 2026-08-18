import type { AiGenerateInput, AiGenerateResult, AiProvider } from "@/lib/ai/types";

/**
 * Deterministic offline provider. Generates templated content so the whole
 * AI workflow (listing generation, auto-translation, review) can be exercised
 * without any API key. Switch AI_PROVIDER (or Settings in the admin) to a
 * real provider for production-quality output.
 */
export class MockProvider implements AiProvider {
  readonly name = "mock";
  readonly model = "mock-1";

  async generate(input: AiGenerateInput): Promise<AiGenerateResult> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const json = this.detectJsonRequest(input.prompt);
    const text = json ? JSON.stringify(json, null, 2) : input.prompt.slice(0, 200);
    return { text, tokenUsage: 256 };
  }

  private detectJsonRequest(prompt: string): Record<string, unknown> | null {
    const isDe = /Target language:\s*German/i.test(prompt);

    // Listing generation: keys line + "Shelter name:" or "Business name:" brief block
    if (/keys: name, shortDescription, description/i.test(prompt) && /(Shelter|Business) name:/i.test(prompt)) {
      const name = /(?:Shelter|Business) name:\s*(.+)/i.exec(prompt)?.[1]?.trim() ?? "Tierheim";
      const city = /City:\s*(.+)/i.exec(prompt)?.[1]?.trim() ?? "Germany";
      return isDe ? mockListingDe(name, city) : mockListingEn(name, city);
    }

    // Listing translation
    if (/Translate the following directory listing/i.test(prompt)) {
      const name = /Name:\s*(.+)/i.exec(prompt)?.[1]?.trim() ?? "Tierheim";
      const short =
        /Short description:\s*(.+)/i.exec(prompt)?.[1]?.trim() ??
        "Shelter description";
      const desc =
        /Description \(Markdown\):\n([\s\S]+)$/i.exec(prompt)?.[1]?.trim() ?? "";
      if (isDe) {
        return {
          name,
          shortDescription: `Deutsche Übersetzung (Entwurf): ${short}`.slice(0, 280),
          description: `**Automatisch generierter Übersetzungsentwurf (Mock-Provider).** Bitte vor der Veröffentlichung prüfen.\n\n${desc}`,
        };
      }
      return {
        name,
        shortDescription: `Translation draft: ${short}`.slice(0, 280),
        description: `**Automatically generated translation draft (mock provider).** Please review before publishing.\n\n${desc}`,
      };
    }

    // Article / page translation
    if (/Translate the following (article|page)/i.test(prompt)) {
      const title = /Title:\s*(.+)/i.exec(prompt)?.[1]?.trim() ?? "Untitled";
      return isDe
        ? mockContentTranslationDe(title)
        : mockContentTranslationGeneric(title);
    }

    // Core page generation
    const pageMatch = /Write the "([\w-]+)" page/i.exec(prompt);
    if (pageMatch) {
      return isDe ? mockPageDe(pageMatch[1]) : mockPageEn(pageMatch[1]);
    }

    return null;
  }
}

function mockListingEn(name: string, city: string) {
  return {
    name,
    shortDescription: `${name} in ${city} is a non-profit animal shelter caring for dogs until they find a loving new home.`,
    description: [
      `${name} is a non-profit animal shelter located in ${city}, Germany. The team of permanent staff and volunteers cares for dogs of all ages and sizes — from lively puppies to calm seniors waiting for a second chance.`,
      "",
      "Every dog receives a veterinary check, vaccinations, deworming, microchipping and neutering (where age-appropriate) before adoption. The shelter team assesses each dog's character carefully so that adopters get an honest picture of their future companion's needs.",
      "",
      `Visits are welcome during opening hours. If you are considering adopting, the team at ${name} will gladly advise you — from the first meeting to the settling-in period at home. The shelter is funded by donations, adoption fees and membership fees; every contribution directly helps the animals in its care.`,
    ].join("\n"),
    seoTitle: `${name} – Dog Shelter in ${city}`,
    seoDescription: `${name} in ${city}: adopt a dog, visit the shelter, or support their work. Opening hours, contact details and adoption information.`,
  };
}

function mockListingDe(name: string, city: string) {
  return {
    name,
    shortDescription: `${name} in ${city} ist ein gemeinnütziges Tierheim, das Hunde pflegt, bis sie ein liebevolles Zuhause finden.`,
    description: [
      `${name} ist ein gemeinnütziges Tierheim in ${city}. Ein Team aus Festangestellten und Ehrenamtlichen kümmert sich um Hunde jeden Alters — von verspielten Welpen bis zu ruhigen Senioren, die auf eine zweite Chance warten.`,
      "",
      "Jeder Hund wird vor der Adoption tierärztlich untersucht, geimpft, entwurmt, gechipt und altersgerecht kastriert. Das Team beobachtet den Charakter jedes Hundes genau, damit Adoptierende ein ehrliches Bild von den Bedürfnissen ihres künftigen Begleiters bekommen.",
      "",
      `Besuche sind während der Öffnungszeiten herzlich willkommen. Wenn du über eine Adoption nachdenkst, berät dich das Team von ${name} gerne — vom ersten Kennenlernen bis zur Eingewöhnung zu Hause. Das Tierheim finanziert sich über Spenden, Adoptionsgebühren und Mitgliedsbeiträge; jeder Beitrag kommt direkt den Tieren zugute.`,
    ].join("\n"),
    seoTitle: `${name} – Tierheim in ${city}`,
    seoDescription: `${name} in ${city}: Hund adoptieren, Tierheim besuchen oder die Arbeit unterstützen. Öffnungszeiten, Kontaktdaten und Adoptionsinfos.`,
  };
}

function mockContentTranslationDe(title: string) {
  return {
    title: `${title} (Deutsche Übersetzung)`,
    excerpt: "Automatisch erstellter Entwurf einer deutschen Übersetzung.",
    body: [
      "Dies ist ein automatisch generierter Übersetzungsentwurf (Mock-Provider).",
      "",
      `Der Originalartikel „${title}" wurde als Entwurf ins Deutsche übertragen. Bitte prüfe und bearbeite diesen Text, bevor du ihn veröffentlichst.`,
      "",
      "Wechsle in den Einstellungen zu einem echten KI-Anbieter (z. B. Gemini oder DeepSeek), um hochwertige Übersetzungen zu erhalten.",
    ].join("\n"),
  };
}

function mockContentTranslationGeneric(title: string) {
  return {
    title: `${title} (AI translation draft)`,
    excerpt: "Automatically created translation draft.",
    body: [
      "This is an automatically generated translation draft (mock provider).",
      "",
      `The original article "${title}" was copied as a draft into this language. Please review and edit before publishing.`,
      "",
      "Switch to a real AI provider (e.g. Gemini or DeepSeek) in Settings for high-quality translations.",
    ].join("\n"),
  };
}

function mockPageEn(pageSlug: string) {
  const titles: Record<string, string> = {
    about: "About House of Dogs",
    contact: "Contact Us",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    disclaimer: "Disclaimer",
  };
  return {
    title: titles[pageSlug] ?? pageSlug,
    excerpt: "Generated draft page — please review before publishing.",
    body: [
      `## ${titles[pageSlug] ?? pageSlug}`,
      "",
      "This page was generated as a draft by the mock AI provider. Review, edit, and publish it from the admin panel.",
      "",
      "House of Dogs helps people discover dog shelters across Germany, understand the adoption process, and give a shelter dog a loving home.",
    ].join("\n"),
    seoTitle: titles[pageSlug] ?? pageSlug,
    seoDescription: "Generated draft — replace with a real meta description.",
  };
}

function mockPageDe(pageSlug: string) {
  const titles: Record<string, string> = {
    about: "Über House of Dogs",
    contact: "Kontakt",
    privacy: "Datenschutzerklärung",
    terms: "Nutzungsbedingungen",
    disclaimer: "Haftungsausschluss",
  };
  return {
    title: titles[pageSlug] ?? pageSlug,
    excerpt: "Automatisch generierter Seitenentwurf — bitte vor Veröffentlichung prüfen.",
    body: [
      `## ${titles[pageSlug] ?? pageSlug}`,
      "",
      "Diese Seite wurde als Entwurf vom Mock-KI-Provider erzeugt. Bitte im Admin-Bereich prüfen, bearbeiten und veröffentlichen.",
      "",
      "House of Dogs hilft Menschen, Tierheime in ganz Deutschland zu entdecken, den Adoptionsprozess zu verstehen und einem Schutzhund ein liebevolles Zuhause zu geben.",
    ].join("\n"),
    seoTitle: titles[pageSlug] ?? pageSlug,
    seoDescription: "Generierter Entwurf — durch eine echte Meta-Beschreibung ersetzen.",
  };
}
