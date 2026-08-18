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

    // Listing generation: keys line + "Business name:" brief block
    if (/keys: name, shortDescription, description/i.test(prompt) && /Business name:/i.test(prompt)) {
      const name = /Business name:\s*(.+)/i.exec(prompt)?.[1]?.trim() ?? "Hundetagesstätte";
      const city = /City:\s*(.+)/i.exec(prompt)?.[1]?.trim() ?? "Germany";
      return isDe ? mockListingDe(name, city) : mockListingEn(name, city);
    }

    // Listing translation
    if (/Translate the following directory listing/i.test(prompt)) {
      const name = /Name:\s*(.+)/i.exec(prompt)?.[1]?.trim() ?? "Hundetagesstätte";
      const short =
        /Short description:\s*(.+)/i.exec(prompt)?.[1]?.trim() ??
        "Dog day care description";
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
    shortDescription: `${name} in ${city} is a professional dog day care center offering trusted, supervised care for dogs while their owners are away.`,
    description: [
      `${name} is a professional dog day care center in ${city}, Germany. The experienced team provides a safe, engaging environment where dogs can socialize, play, and receive attentive care throughout the day.`,
      "",
      "Every dog benefits from structured routines, supervised group play, and individual attention tailored to their temperament and energy level. Whether your dog is a playful puppy or a calm senior, the staff ensures each guest feels comfortable and happy.",
      "",
      `Open weekdays and weekends, ${name} welcomes dogs of all breeds and sizes. Contact the center to learn about their services, availability, and pricing — or to book a trial day for your furry companion. Professional dog care gives you peace of mind while your dog has a great time.`,
    ].join("\n"),
    seoTitle: `${name} – Dog Day Care in ${city}`,
    seoDescription: `${name} in ${city}: professional dog day care, supervised play, and trusted care for your dog. Contact, opening hours, and services.`,
  };
}

function mockListingDe(name: string, city: string) {
  return {
    name,
    shortDescription: `${name} in ${city} ist eine professionelle Hundetagesbetreuung, die zuverlässige und beaufsichtigte Pflege für Hunde bietet.`,
    description: [
      `${name} ist eine professionelle Hundetagesbetreuung in ${city}, Deutschland. Das erfahrene Team bietet eine sichere und anregende Umgebung, in der Hunde den ganzen Tag über sozialisiert, spielen und aufmerksame Pflege erhalten.`,
      "",
      "Jeder Hund profitiert von strukturierten Routinen, beaufsichtigter Gruppenbeschäftigung und individueller Aufmerksamkeit, die auf sein Temperament und sein Energieniveau abgestimmt ist. Egal ob dein Hund ein verspielter Welpe oder ein ruhiger Senior ist — das Team sorgt dafür, dass sich jeder Gast wohlfühlt.",
      "",
      `${name} empfängt Hunde aller Rassen und Größen an Werktagen und Wochenenden. Kontaktiere das Zentrum, um mehr über die Leistungen, Verfügbarkeit und Preise zu erfahren — oder um einen Probetag für deinen pelzigen Begleiter zu buchen. Professionelle Hundebetreuung gibt dir ein gutes Gewissen, während deinen Hund eine großartige Zeit erwartet.`,
    ].join("\n"),
    seoTitle: `${name} – Hundetagesbetreuung in ${city}`,
    seoDescription: `${name} in ${city}: professionelle Hundetagesbetreuung, beaufsichtigte Beschäftigung und zuverlässige Pflege. Kontakt, Öffnungszeiten und Leistungen.`,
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
      "House of Dogs helps dog owners discover trusted day care centers across Germany, compare services, and find the best care for their furry companions.",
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
      "House of Dogs hilft Hundebesitzern, vertrauenswürdige Hundetagesbetreuungen in ganz Deutschland zu entdecken, Leistungen zu vergleichen und die beste Pflege für ihre pelzigen Begleiter zu finden.",
    ].join("\n"),
    seoTitle: titles[pageSlug] ?? pageSlug,
    seoDescription: "Generierter Entwurf — durch eine echte Meta-Beschreibung ersetzen.",
  };
}
