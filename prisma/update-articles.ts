import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

const articles = [
  {
    oldSlug: "how-to-adopt-a-dog-from-a-german-tierheim",
    newSlug: "how-to-choose-the-right-dog-day-care",
    titleEn: "How to Choose the Right Dog Day Care in Germany",
    titleDe: "So wählst du die richtige Hundetagesbetreuung",
    excerptEn:
      "What to look for when choosing a dog day care center: staff qualifications, safety, group sizes, and questions to ask before you book.",
    excerptDe:
      "Worauf du bei der Wahl einer Hundetagesbetreuung achten solltest: Qualifikation, Sicherheit, Gruppengröße und die richtigen Fragen.",
    bodyEn: `Choosing a dog day care center is an important decision for both you and your dog. The right center provides professional care, socialization, and peace of mind while you're at work or away. Here's what to look for.

## Staff qualifications and supervision

Ask about the staff-to-dog ratio. A good day care center has at least one trained supervisor for every 10-15 dogs. Staff should have experience with dog behavior, first aid training, and the ability to read canine body language.

## Safety and cleanliness

Visit the facility before booking. Look for:
- Secure fencing and double-gate entry systems
- Clean, well-ventilated indoor and outdoor spaces
- Separate areas for small and large dogs
- Non-slip flooring and safe play equipment

## Group sizes and temperament matching

Dogs should be grouped by size, energy level, and play style. Ask how the center introduces new dogs and whether they conduct temperament assessments before admission.

## Daily routine and activities

A structured day includes:
- Supervised group play sessions
- Rest periods (dogs need breaks too)
- Individual attention and enrichment activities
- Outdoor walks or play in fenced yards

## Questions to ask before booking

1. What is your staff-to-dog ratio?
2. How do you handle conflicts between dogs?
3. What vaccination requirements do you have?
4. Can I tour the facility during operating hours?
5. What is your policy on feeding and medication?
6. Do you offer a trial day?

## Trust your instincts

If a center is reluctant to answer questions, won't allow visits, or seems disorganized, look elsewhere. Your dog deserves a safe, caring environment with professional supervision.`,
    bodyDe: `Die Wahl einer Hundetagesbetreuung ist eine wichtige Entscheidung für dich und deinen Hund. Die richtige Einrichtung bietet professionelle Pflege, Sozialisierung und ein gutes Gefühl, wenn du bei der Arbeit oder unterwegs bist.

## Qualifikation und Betreuung

Frag nach dem Betreuungsschlüssel. Eine gute Tagesbetreuung hat mindestens eine geschulte Aufsichtsperson pro 10-15 Hunde. Das Personal sollte Erfahrung im Umgang mit Hunden, Erste-Hilfe-Kenntnisse und die Fähigkeit haben, Körpersprache zu lesen.

## Sicherheit und Sauberkeit

Besuche die Einrichtung vor der Buchung. Achte auf:
- Sichere Umzäunung und Doppeltor-Systeme
- Saubere, gut belüftete Innen- und Außenbereiche
- Getrennte Bereiche für kleine und große Hunde
- Rutschfester Boden und sicheres Spielzeug

## Gruppengrößen und Temperament

Hunde sollten nach Größe, Energielevel und Spielstil gruppiert werden. Frag, wie neue Hunde eingewöhnt werden und ob es eine Verträglichkeitsprüfung gibt.

## Tagesablauf und Aktivitäten

Ein strukturierter Tag umfasst:
- Beaufsichtigte Gruppenaktivitäten
- Ruhephasen (Hunde brauchen auch Pausen)
- Individuelle Aufmerksamkeit und Beschäftigung
- Spaziergänge oder Spiel im gesicherten Außenbereich

## Fragen vor der Buchung

1. Wie hoch ist der Betreuungsschlüssel?
2. Wie gehen Sie mit Konflikten zwischen Hunden um?
3. Welche Impfungen sind erforderlich?
4. Kann ich die Einrichtung während der Betriebszeiten besichtigen?
5. Wie ist die Politik regarding Fütterung und Medikamente?
6. Bieten Sie einen Probetag an?

## Vertraue deinem Bauchgefühl

Wenn eine Einrichtung Fragen nicht beantworten will, keine Besichtigungen erlaubt oder unorganisiert wirkt, suche woanders. Dein Hund verdient eine sichere, liebevolle Umgebung mit professioneller Betreuung.`,
  },
  {
    oldSlug: "first-week-home-with-a-rescue-dog",
    newSlug: "your-dogs-first-week-at-day-care",
    titleEn: "Your Dog's First Week at Day Care: What to Expect",
    titleDe: "Die erste Woche deines Hundes in der Tagesbetreuung",
    excerptEn:
      "How to prepare your dog for their first day at day care, what to expect during the settling-in period, and how to make the transition smooth.",
    excerptDe:
      "Wie du deinen Hund auf den ersten Tag vorbereitest, was du in der Eingewöhnungszeit erwarten kannst und wie du den Übergang erleichterst.",
    bodyEn: `Starting day care is a big change for your dog. Understanding the settling-in process helps you support them and set realistic expectations.

## Before the first day

- Visit the center with your dog for a short meet-and-greet
- Ensure vaccinations are up to date
- Pack their regular food if meals are provided
- Share any behavioral notes with the staff

## Day 1: The introduction

Most centers start with a short visit (2-4 hours). Your dog will:
- Meet the staff one-on-one
- Be slowly introduced to the group
- Have plenty of breaks and quiet time

It's normal for dogs to seem cautious or overwhelmed on day one.

## Days 2-3: Finding their place

Your dog starts to:
- Recognize the routine and staff
- Test boundaries with other dogs
- Find their preferred playmates and rest spots

Some dogs have more energy at pick-up — this is normal excitement, not a sign of a bad day.

## Days 4-7: Settling in

By the end of the first week, most dogs:
- Run to the door at drop-off
- Have established play buddies
- Know the daily rhythm (play, rest, play, rest)

## Signs your dog is happy at day care

- Excited to arrive, calm at pick-up
- Eating and sleeping normally at home
- No signs of stress (excessive licking, withdrawal)

## When to be concerned

If after 2 weeks your dog still shows stress (refusing to enter, loss of appetite, unusual aggression), talk to the staff. Some dogs need a different group size or play style match.

Trust the process — most dogs thrive at day care within a week.`,
    bodyDe: `Der Start in der Tagesbetreuung ist eine große Veränderung für deinen Hund. Wenn du den Eingewöhnungsprozess verstehst, kannst du ihn gut unterstützen.

## Vor dem ersten Tag

- Besuche die Einrichtung mit deinem Hund für ein kurzes Kennenlernen
- Stelle sicher, dass Impfungen aktuell sind
- Packe das gewohnte Futter ein, falls Mahlzeiten angeboten werden
- Teile dem Team wichtige Verhaltenshinweise mit

## Tag 1: Die Eingewöhnung

Die meisten Einrichtungen starten mit einem kurzen Besuch (2-4 Stunden). Dein Hund wird:
- Das Team einzeln kennenlernen
- Langsam an die Gruppe herangeführt
- Viel Ruhe und Pausen haben

Es ist normal, dass Hunde am ersten Tag vorsichtig oder überwältigt wirken.

## Tag 2-3: Den Platz finden

Dein Hund beginnt:
- Die Routine und das Team zu erkennen
- Grenzen mit anderen Hunden auszutesten
- Spielkameraden und Ruheplätze zu finden

Manche Hunde haben bei der Abholung mehr Energie — das ist normale Aufregung.

## Tag 4-7: Angekommen

Nach der ersten Woche:
- Rennt dein Hund freudig zur Tür
- Hat feste Spielkameraden gefunden
- Kennt den Tagesrhythmus

## Zeichen, dass dein Hund glücklich ist

- Freut sich bei der Ankunft, ruhig bei der Abholung
- Isst und schläft zu Hause normal
- Keine Anzeichen von Stress

## Wann du besorgt sein solltest

Wenn nach 2 Wochen noch Stressanzeichen bestehen, sprich mit dem Team. Manche Hunde brauchen eine andere Gruppengröße oder Spielstil-Passung.`,
  },
  {
    oldSlug: "what-adoption-fees-cover",
    newSlug: "what-dog-day-care-costs",
    titleEn: "What Dog Day Care Costs in Germany",
    titleDe: "Was Hundetagesbetreuung in Deutschland kostet",
    excerptEn:
      "A transparent look at dog day care pricing in Germany: daily rates, monthly packages, and what factors affect the cost.",
    excerptDe:
      "Ein transparenter Blick auf die Preise für Hundetagesbetreuung: Tagessätze, Monatspakete und welche Faktoren den Preis beeinflussen.",
    bodyEn: `Dog day care in Germany is an investment in your dog's wellbeing. Understanding the cost structure helps you budget and compare providers.

## Typical price ranges

Prices vary by city and facility:
- **Major cities** (Berlin, Munich, Hamburg): €25-45 per day
- **Mid-size cities**: €20-35 per day
- **Rural areas**: €15-25 per day

## What affects the price

- **Location**: City centers cost more than suburbs
- **Group size**: Smaller groups = higher prices
- **Services included**: Walking, training, grooming add-ons
- **Hours**: Full day (8-10 hours) vs. half day
- **Frequency**: Regular bookings often get discounts

## Monthly packages

Many centers offer packages:
- 5 days/month: €100-200
- 10 days/month: €180-350
- 20 days/month: €350-600

## Additional costs to consider

- Trial day (sometimes free, sometimes €15-25)
- Food if provided
- Transportation/pickup services
- Holiday surcharges

## Is it worth it?

Consider the value:
- Professional supervision and safety
- Socialization with other dogs
- Mental and physical stimulation
- Peace of mind while you work

## Tips for saving money

1. Book weekly packages instead of daily
2. Ask about multi-dog discounts
3. Consider half-days if your schedule allows
4. Some employers offer childcare-style benefits for pets

Compare at least 3 centers in your area — price differences can be significant, and the most expensive isn't always the best fit for your dog.`,
    bodyDe: `Hundetagesbetreuung in Deutschland ist eine Investition in das Wohlbefinden deines Hundes. Wenn du die Preisstruktur verstehst, kannst du besser planen und vergleichen.

## Typische Preisspannen

Die Preise variieren je nach Stadt und Einrichtung:
- **Großstädte** (Berlin, München, Hamburg): 25-45 € pro Tag
- **Mittelstädte**: 20-35 € pro Tag
- **Ländliche Regionen**: 15-25 € pro Tag

## Was den Preis beeinflusst

- **Lage**: Innenstädte kosten mehr als Vororte
- **Gruppengröße**: Kleinere Gruppen = höhere Preise
- **Leistungen**: Spaziergänge, Training, Pflege
- **Stunden**: Ganztags (8-10 Stunden) vs. halbtags
- **Häufigkeit**: Regelmäßige Buchungen erhalten oft Rabatte

## Monatspakete

Viele Einrichtungen bieten Pakete an:
- 5 Tage/Monat: 100-200 €
- 10 Tage/Monat: 180-350 €
- 20 Tage/Monat: 350-600 €

## Zusätzliche Kosten

- Probetag (manchmal kostenlos, manchmal 15-25 €)
- Futter, falls bereitgestellt
- Abholung und Bringdienst
- Feiertagszuschläge

## Lohnt es sich?

Bedenke den Wert:
- Professionelle Aufsicht und Sicherheit
- Sozialisierung mit anderen Hunden
- Mentale und körperliche Auslastung
- Gutes Gefühl bei der Arbeit

## Spartipps

1. Wochepakete statt Einzeltage buchen
2. Nach Mehrhunde-Rabatten fragen
3. Halbtage in Betracht ziehen
4. Manche Arbeitgeber bieten Zusatzleistungen für Tierbetreuung`,
  },
  {
    oldSlug: "puppy-or-adult-choosing-the-right-shelter-dog",
    newSlug: "puppy-or-adult-day-care-for-every-age",
    titleEn: "Puppy or Adult? Day Care for Every Life Stage",
    titleDe: "Welpe oder erwachsen? Tagesbetreuung für jedes Alter",
    excerptEn:
      "How day care benefits dogs at different life stages — from puppy socialization to senior care and everything in between.",
    excerptDe:
      "Wie Tagesbetreuung Hunde in verschiedenen Lebensphasen unterstützt — von der Welpensozialisierung bis zur Seniorenbetreuung.",
    bodyEn: `Dog day care isn't just for young, high-energy dogs. Every life stage has different needs, and a good day care center adapts to each one.

## Puppies (2-6 months)

Day care for puppies focuses on:
- **Socialization**: Safe exposure to other dogs, people, and environments
- **Basic manners**: Learning bite inhibition and appropriate play
- **Potty training reinforcement**: Consistent schedule
- **Rest**: Puppies need frequent naps — good centers have quiet puppy zones

Many centers require puppies to be fully vaccinated before joining group play.

## Adolescents (6-18 months)

The teenage years are when dogs:
- Test boundaries with other dogs
- Have high energy that needs structured outlets
- Benefit from consistent rules and supervision

Day care provides the social learning that adolescent dogs desperately need.

## Adults (18 months - 7 years)

Adult dogs thrive on:
- Regular exercise and mental stimulation
- Consistent playgroups with familiar friends
- A predictable routine

Day care prevents boredom-related behavioral issues like destructive chewing or excessive barking.

## Seniors (7+ years)

Senior dogs benefit from:
- Gentle, low-impact activities
- Smaller, calmer play groups
- More rest periods
- Individual attention from staff

Many centers have special senior programs with softer bedding and shorter activity blocks.

## Matching the center to your dog's age

When choosing a day care, ask:
- Do you separate by age or energy level?
- How do you handle puppies vs. adults?
- Are there quiet areas for senior dogs?
- What is your approach to different play styles?

The right day care center meets your dog where they are — whether that's a bouncy puppy learning the ropes or a distinguished senior who prefers a sunny nap spot.`,
    bodyDe: `Hundetagesbetreuung ist nicht nur für junge, energiegeladene Hunde. Jede Lebensphase hat unterschiedliche Bedürfnisse, und eine gute Einrichtung passt sich jeder an.

## Welpen (2-6 Monate)

Bei Welpen liegt der Fokus auf:
- **Sozialisierung**: Sichere Gewöhnung an Hunde, Menschen und Umgebungen
- **Grundmanieren**: Beißhemmung und angemessenes Spiel lernen
- **Sauberkeitstraining**: Konsistenter Zeitplan
- **Ruhe**: Welpen brauchen häufige Nickerchen

Viele Einrichtungen verlangen vollständige Impfungen vor dem Gruppenkontakt.

## Junghunde (6-18 Monate)

In der Pubertät:
- Testen Hunde Grenzen mit Artgenossen
- Haben viel Energie, die kanalisiert werden muss
- Profitieren von konsistenten Regeln

Tagesbetreuung bietet die soziale Lernerfahrung, die Junghunde dringend brauchen.

## Erwachsene (18 Monate - 7 Jahre)

Erwachsene Hunde brauchen:
- Regelmäßige Bewegung und geistige Auslastung
- Feste Spielgruppen mit vertrauten Freunden
- Eine vorhersehbare Routine

Tagesbetreuung verhindert Langeweile-Verhalten wie Zerstörung oder Bellen.

## Senioren (7+ Jahre)

Ältere Hunde profitieren von:
- Sanften, gelenkschonenden Aktivitäten
- Kleineren, ruhigeren Gruppen
- Mehr Ruhephasen
- Individueller Aufmerksamkeit

Viele Einrichtungen haben spezielle Seniorenprogramme.

## Die richtige Wahl treffen

Frag bei der Auswahl:
- Werden Hunde nach Alter oder Energie getrennt?
- Wie gehen Sie mit Welpen um?
- Gibt es Ruhebereiche für Senioren?`,
  },
  {
    oldSlug: "visiting-a-tierheim-what-to-expect",
    newSlug: "visiting-a-dog-day-care",
    titleEn: "Visiting a Dog Day Care: What to Expect and How to Prepare",
    titleDe: "Besuch einer Hundetagesbetreuung: Was dich erwartet",
    excerptEn:
      "A practical guide to touring day care facilities: what to look for, what questions to ask, and how to evaluate if it's right for your dog.",
    excerptDe:
      "Ein praktischer Leitfaden für Besichtigungen: Worauf du achten solltest, welche Fragen du stellen solltest und wie du die richtige Wahl triffst.",
    bodyEn: `A facility visit is the most important step in choosing dog day care. Here's how to make the most of it.

## Before you go

- Schedule during operating hours (not after closing)
- Bring your dog if the center allows it
- Prepare a list of questions
- Check their website and reviews first

## What to observe

### The facility
- Clean, odor-free spaces
- Secure fencing and gated entries
- Adequate shade and shelter outdoors
- Separate areas for different dog sizes

### The staff
- Actively supervising (not sitting on phones)
- Interacting positively with dogs
- Knowledgeable about individual dogs' names and needs
- Calm and confident handling

### The dogs
- Look relaxed and happy
- Appropriate play (not bullying or fear)
- Dogs have access to water
- Rest areas available and used

## Questions to ask

1. What is your staff-to-dog ratio?
2. How are dogs grouped (size, temperament, age)?
3. What is your process for introducing new dogs?
4. How do you handle dog conflicts?
5. What are your vaccination requirements?
6. What is included in the daily rate?
7. Can I see the outdoor play area?
8. What is your emergency protocol?

## Red flags to watch for

- Dogs left unsupervised
- Strong odors or dirty conditions
- Staff who can't answer basic questions
- No separation between sizes
- Reluctance to show you the full facility
- Aggressive play ignored

## After your visit

Trust your gut. The best day care center is one where:
- You feel confident leaving your dog
- The staff genuinely cares about the animals
- Your dog seems comfortable during a trial visit

Book a trial day before committing to a package.`,
    bodyDe: `Eine Besichtigung ist der wichtigste Schritt bei der Wahl einer Hundetagesbetreuung. So machst du das Beste daraus.

## Vor dem Besuch

- Termin während der Betriebszeiten vereinbaren
- Bring deinen Hund mit, falls erlaubt
- Frageliste vorbereiten
- Webseite und Bewertungen prüfen

## Was du beobachten solltest

### Die Einrichtung
- Saubere, geruchsfreie Bereiche
- Sichere Umzäunung und Tore
- Ausreichend Schatten und Unterstand im Freien
- Getrennte Bereiche für verschiedene Hundegrößen

### Das Team
- Aktive Aufsicht (nicht am Handy)
- Positive Interaktion mit Hunden
- Kennt die Namen und Bedürfnisse der Hunde
- Ruhiger, souveräner Umgang

### Die Hunde
- Wirken entspannt und glücklich
- Angemessenes Spiel (kein Mobbing oder Angst)
- Zugang zu Wasser
- Ruhebereiche vorhanden und genutzt

## Fragen, die du stellen solltest

1. Wie hoch ist der Betreuungsschlüssel?
2. Wie werden Hunde gruppiert?
3. Wie läuft die Eingewöhnung neuer Hunde ab?
4. Wie gehen Sie mit Konflikten um?
5. Welche Impfungen sind erforderlich?
6. Was ist im Tagespreis enthalten?
7. Kann ich den Außenbereich sehen?
8. Was ist Ihr Notfallprotokoll?

## Warnsignale

- Hunde ohne Aufsicht
- Starke Gerüche oder schmutzige Bedingungen
- Personal kann Fragen nicht beantworten
- Keine Trennung nach Größen
- Keine Bereitschaft, alles zu zeigen

## Nach dem Besuch

Vertraue deinem Bauchgefühl. Die beste Tagesbetreuung ist eine, bei der:
- Du dich wohl fühlst, deinen Hund dort zu lassen
- Das Team sich aufrichtig um die Tiere kümmert
- Dein Hund sich beim Probetag wohlfühlt`,
  },
];

async function main() {
  for (const art of articles) {
    // Find existing item by old slug
    let item = await p.contentItem.findFirst({
      where: { type: "article", translations: { some: { locale: "en", slug: art.oldSlug } } },
    });

    if (!item) {
      // Try by new slug (in case already updated)
      item = await p.contentItem.findFirst({
        where: { type: "article", translations: { some: { locale: "en", slug: art.newSlug } } },
      });
    }

    if (!item) {
      console.log("Article not found:", art.oldSlug, "— creating new");
      item = await p.contentItem.create({
        data: { type: "article", status: "published", publishedAt: new Date() },
      });
    }

    // Update EN translation
    const enTr = await p.contentTranslation.findFirst({
      where: { contentItemId: item.id, locale: "en" },
    });
    if (enTr) {
      await p.contentTranslation.update({
        where: { id: enTr.id },
        data: {
          title: art.titleEn,
          slug: art.newSlug,
          excerpt: art.excerptEn,
          body: art.bodyEn,
        },
      });
    } else {
      await p.contentTranslation.create({
        data: {
          contentItemId: item.id,
          locale: "en",
          title: art.titleEn,
          slug: art.newSlug,
          excerpt: art.excerptEn,
          body: art.bodyEn,
          status: "published",
        },
      });
    }

    // Update DE translation if exists
    const deTr = await p.contentTranslation.findFirst({
      where: { contentItemId: item.id, locale: "de" },
    });
    if (deTr) {
      await p.contentTranslation.update({
        where: { id: deTr.id },
        data: {
          title: art.titleDe,
          slug: art.newSlug,
          excerpt: art.excerptDe,
          body: art.bodyDe,
          status: "published",
        },
      });
    }

    console.log("Updated:", art.newSlug);
  }
  console.log("All articles updated for dog day care perspective.");
  await p.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
