import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

async function updatePage(
  slug: string,
  locale: string,
  title: string,
  excerpt: string | null,
  body: string,
) {
  const item = await p.contentItem.findFirst({
    where: { type: "page", translations: { some: { locale, slug } } },
  });
  if (!item) {
    console.log("Page not found:", slug, locale);
    return;
  }
  await p.contentTranslation.updateMany({
    where: { contentItemId: item.id, locale },
    data: { title, excerpt, body },
  });
  console.log("Updated:", slug, locale);
}

const aboutEn = `## Who We Are

House of Dogs is Germany's leading directory for dog day care centers and professional dog care services. We connect dog owners with verified, trusted providers across every major city — from Berlin and Munich to Hamburg, Frankfurt, and beyond.

## Our Mission

Every dog deserves quality care while their owner is away. Our mission is to make it easy for dog owners to find, compare, and choose the right day care center for their furry companion — with transparent information, real reviews, and verified business details.

## What We Offer

- **Verified Listings**: Every day care center in our directory is reviewed before publication. We verify contact details, services offered, and operational status.
- **Comprehensive Profiles**: Each listing includes opening hours, services, location, contact information, and Google ratings — everything you need to make an informed decision.
- **Multi-Language Support**: Our directory is available in English, German, and more languages coming soon — because dog owners come from everywhere.
- **Expert Guides**: Our articles cover everything from choosing the right day care to understanding dog socialization, health, and training.

## Our Values

- **Trust First**: We only list verified providers. Your dog's safety is our top priority.
- **Transparency**: Clear information, honest reviews, no hidden agendas.
- **Free for Everyone**: Our directory is free for both dog owners and day care providers. Always.
- **Community**: We believe in building a community of responsible dog owners and caring professionals.

## Get In Touch

Have questions, suggestions, or want to list your day care center? Visit our [Contact](/en/contact) page or reach out to us directly. We read every message and respond within two working days.

House of Dogs is an independent platform and is not affiliated with any individual day care center or association.`;

const aboutDe = `## Wer wir sind

House of Dogs ist Deutschlands führendes Verzeichnis für Hundetagesstätten und professionelle Hundebetreuungsangebote. Wir verbinden Hundebesitzer mit geprüften und vertrauenswürdigen Anbietern in jeder großen Stadt — von Berlin und München bis Hamburg, Frankfurt und darüber hinaus.

## Unsere Mission

Jeder Hund verdient hochwertige Betreuung, wenn sein Besitzer nicht da ist. Unsere Mission ist es, Hundebesitzern zu helfen, die richtige Tagesbetreuung für ihren pelzigen Begleiter zu finden, zu vergleichen und auszuwählen — mit transparenten Informationen, echten Bewertungen und geprüften Geschäftsdetails.

## Was wir bieten

- **Geprüfte Einträge**: Jede Tagesbetreuung in unserem Verzeichnis wird vor der Veröffentlichung überprüft. Wir verifizieren Kontaktdaten, angebotene Leistungen und den Betriebsstatus.
- **Umfassende Profile**: Jeder Eintrag enthält Öffnungszeiten, Leistungen, Standort, Kontaktdaten und Google-Bewertungen — alles, was du für eine fundierte Entscheidung brauchst.
- **Mehrsprachigkeit**: Unser Verzeichnis ist auf Englisch, Deutsch und weiteren Sprachen verfügbar.
- **Expertenratgeber**: Unsere Artikel decken alles ab — von der Wahl der richtigen Tagesbetreuung bis hin zu Hundesozialisierung, Gesundheit und Training.

## Unsere Werte

- **Vertrauen zuerst**: Wir listen nur geprüfte Anbieter. Die Sicherheit deines Hundes hat oberste Priorität.
- **Transparenz**: Klare Informationen, ehrliche Bewertungen, keine versteckten Absichten.
- **Kostenlos für alle**: Unser Verzeichnis ist für Hundebesitzer und Tagesbetreuungen gleichermaßen kostenlos. Immer.
- **Gemeinschaft**: Wir glauben an den Aufbau einer Gemeinschaft verantwortungsvoller Hundebesitzer und fürsorglicher Fachleute.

## Kontakt

Hast du Fragen, Anregungen oder möchtest deine Tagesbetreuung eintragen? Besuche unsere Kontaktseite oder schreib uns direkt. Wir lesen jede Nachricht und antworten innerhalb von zwei Werktagen.`;

const privacyEn = `## 1. Data Controller

House of Dogs (the website operator). Contact: hello@houseofdogs.example.

## 2. Data We Process

- **Server logs** (IP address, browser, timestamp) for security and operation.
- **Contact messages** you send us by email.
- **Account data** (admin users only): email, name, role — stored securely in our database.
- No analytics or tracking cookies are set by default.

## 3. Legal Basis

Processing occurs under Art. 6(1)(f) GDPR (legitimate interest in operating the directory) and, for email correspondence, Art. 6(1)(b) GDPR.

## 4. Directory Listings

Listing information is sourced from publicly available business data and provider submissions. We verify listings before publication but cannot guarantee completeness at all times.

## 5. AI-Generated Content

Some directory content may be generated or translated using AI tools. All AI-generated content is reviewed by human editors before publication. We do not use AI to process personal data.

## 6. Your Rights

You have rights of access, rectification, erasure, restriction, data portability, and objection (Art. 15–21 GDPR), plus the right to complain to a supervisory authority.

## 7. External Links

Listings link to third-party websites; their privacy policies apply there.

## 8. Contact for Privacy

For privacy inquiries, contact hello@houseofdogs.example.`;

const termsEn = `## 1. Acceptance of Terms

By using the House of Dogs directory, you agree to these terms.

## 2. Nature of the Directory

House of Dogs is an informational directory of dog day care centers and dog care services in Germany. Listing information is compiled with care but provided as-is. Business details can change at any time — always verify directly with the provider.

## 3. No Service Relationship

House of Dogs is not a party to any service agreement between you and a listed day care center. We do not process bookings, payments, or reservations.

## 4. Listing Accuracy

We verify listings before publication and update information when providers notify us of changes. However, we cannot guarantee that all information is current at all times.

## 5. User Conduct

You agree to use the directory for lawful purposes only. Do not submit false information or interfere with the operation of the website.

## 6. Intellectual Property

All content on House of Dogs is protected by copyright. Directory listings may be reproduced for personal, non-commercial use.

## 7. Limitation of Liability

We are liable without limitation only for intent and gross negligence, and otherwise only for breach of essential contractual obligations, within the limits of German law.

## 8. Governing Law

German law applies.`;

const disclaimerEn = `## Directory Information

Directory entries are maintained with reasonable care. We cannot guarantee completeness or current accuracy of opening hours, contact details, services, or pricing. Always confirm directly with the day care center before visiting or booking.

## Reviews and Ratings

Google ratings displayed in our directory are sourced from Google Business profiles and reflect the aggregate rating at the time of retrieval. House of Dogs does not alter or influence these ratings.

## Health and Care Topics

Our articles and guides are general information, not veterinary advice. For your dog's specific health needs, always consult a qualified veterinarian.

## External Links

We are not responsible for the content of linked external websites.

## AI-Generated Content

Some content in our directory is generated or translated using AI tools. While we review all AI output before publication, we recommend verifying specific details directly with the provider.`;

const contactEn = `We read every message.

## For Dog Owners

Questions about a listing, suggestions, or feedback on our guides: **hello@houseofdogs.example**

## For Day Care Providers

Want your dog day care center listed, updated, or removed? Write to **listings@houseofdogs.example** with your business name, city, and a link to your website. Listings are free.

## For Partnerships and Press

**press@houseofdogs.example**

We usually reply within two working days.

Note: We are not a day care center ourselves. For urgent dog care needs, please contact your local provider directly.`;

async function main() {
  await updatePage("about", "en", "About House of Dogs", "Germany's trusted directory for dog day care centers.", aboutEn);
  await updatePage("about", "de", "Über House of Dogs", "Deutschlands vertrauenswürdiges Verzeichnis für Hundetagesstätten.", aboutDe);
  await updatePage("privacy", "en", "Privacy Policy", null, privacyEn);
  await updatePage("terms", "en", "Terms of Use", null, termsEn);
  await updatePage("disclaimer", "en", "Disclaimer", null, disclaimerEn);
  await updatePage("contact", "en", "Contact Us", null, contactEn);
  console.log("All CMS pages updated for dog day care perspective.");
  await p.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
