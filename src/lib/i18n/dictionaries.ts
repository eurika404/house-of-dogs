// Public UI strings — Dog Day Care Directory perspective.
// English is the source of truth; other locales fall back to English for missing keys.

const en = {
  "nav.home": "Home",
  "nav.directory": "Day Care Directory",
  "nav.articles": "Guides",
  "nav.about": "About",
  "nav.contact": "Contact",
  "nav.menu": "Menu",

  "home.searchTitle": "Find the best dog day care in Germany",
  "home.searchSubtitle":
    "Discover trusted dog day care centers, read reviews, compare services, and give your dog the care they deserve.",
  "home.searchPlaceholder": "Search by name, city, or service…",
  "home.searchCta": "Search",
  "home.popularCategories": "Browse by service type",
  "home.featuredShelters": "Top-rated day care centers",
  "home.featuredSheltersSub": "Hand-picked, verified dog care providers across Germany",
  "home.viewAll": "View all",
  "home.latestArticles": "Dog care guides & tips",
  "home.latestArticlesSub": "Expert advice for happy, healthy dogs",
  "home.trustTitle": "Why House of Dogs",
  "home.trust1Title": "Verified providers",
  "home.trust1Body":
    "Every listed day care center is reviewed by our team before publication — so you can trust who cares for your dog.",
  "home.trust2Title": "Free to use",
  "home.trust2Body":
    "Our directory is free for both dog owners and day care providers. Always.",
  "home.trust3Title": "Care-first approach",
  "home.trust3Body":
    "We focus on quality dog care — professional services that keep your dog happy, safe, and socialized while you're away.",

  "directory.title": "Dog Day Care Directory",
  "directory.subtitle": "Trusted dog day care centers and care services across Germany",
  "directory.resultsCount": "{count} day care centers found",
  "directory.noResults": "No day care centers match your search.",
  "directory.noResultsHint": "Try a different city or clear the filters.",
  "directory.clearFilters": "Clear filters",
  "directory.filterCategory": "Service type",
  "directory.filterCity": "City",
  "directory.filterRegion": "State",
  "directory.filterAll": "All",
  "directory.filterVerified": "Verified only",
  "directory.sort": "Sort by",
  "directory.sortRelevance": "Relevance",
  "directory.sortNewest": "Newest",
  "directory.sortAZ": "A–Z",
  "directory.searchPlaceholder": "Search by name, city, or service…",
  "directory.apply": "Apply filters",

  "listing.verified": "Verified",
  "listing.viewProfile": "View profile",
  "listing.website": "Website",
  "listing.phone": "Phone",
  "listing.email": "Email",
  "listing.address": "Address",
  "listing.hours": "Opening hours",
  "listing.closed": "Closed",
  "listing.open": "Open",
  "listing.categories": "Services",
  "listing.related": "Similar day care centers",
  "listing.report": "Report or update this listing",
  "listing.contactShelter": "Contact this provider",
  "listing.about": "About this provider",
  "listing.location": "Location",
  "listing.getDirections": "Get directions",

  "articles.title": "Dog Care Guides & Tips",
  "articles.subtitle": "Expert advice for dog owners — from choosing the right day care to keeping your dog healthy",
  "articles.readMore": "Read article",
  "articles.related": "Related articles",
  "articles.backToArticles": "All articles",
  "articles.empty": "No articles yet — check back soon.",

  "article.published": "Published",
  "article.updated": "Updated",

  "fallback.notice":
    "This content is shown in English because it has not been translated to your language yet.",

  "pagination.previous": "Previous",
  "pagination.next": "Next",

  "footer.tagline": "Helping dog owners find trusted day care across Germany.",
  "footer.explore": "Explore",
  "footer.information": "Information",
  "footer.legal": "Legal",
  "footer.privacy": "Privacy Policy",
  "footer.terms": "Terms of Use",
  "footer.disclaimer": "Disclaimer",

  "common.language": "Language",
  "common.category": "Category",
  "common.notFound": "Page not found",
  "common.notFoundBody":
    "The page you are looking for does not exist or has been moved.",
  "common.backHome": "Back to homepage",
  "common.error": "Something went wrong. Please try again.",
};

export type DictKey = keyof typeof en;
type Dict = Partial<Record<DictKey, string>>;

const de: Dict = {
  "nav.home": "Startseite",
  "nav.directory": "Tagesbetreuung",
  "nav.articles": "Ratgeber",
  "nav.about": "Über uns",
  "nav.contact": "Kontakt",
  "nav.menu": "Menü",

  "home.searchTitle": "Finde die beste Hundetagesbetreuung in Deutschland",
  "home.searchSubtitle":
    "Entdecke geprüfte Hundetagesstätten, lies Bewertungen, vergleiche Angebote und gib deinem Hund die Pflege, die er verdient.",
  "home.searchPlaceholder": "Nach Name, Stadt oder Leistung suchen…",
  "home.searchCta": "Suchen",
  "home.popularCategories": "Nach Leistungsart stöbern",
  "home.featuredShelters": "Bestbewertete Tagesbetreuungen",
  "home.featuredSheltersSub": "Handverlesene, geprüfte Hundebetreuer in ganz Deutschland",
  "home.viewAll": "Alle ansehen",
  "home.latestArticles": "Hunderatgeber & Tipps",
  "home.latestArticlesSub": "Expertenwissen für glückliche, gesunde Hunde",
  "home.trustTitle": "Warum House of Dogs",
  "home.trust1Title": "Geprüfte Anbieter",
  "home.trust1Body":
    "Jede gelistete Tagesbetreuung wird vor der Veröffentlichung von unserem Team geprüft — damit du weißt, wer sich um deinen Hund kümmert.",
  "home.trust2Title": "Kostenlos nutzbar",
  "home.trust2Body":
    "Unser Verzeichnis ist für Hundebesitzer und Betreuer gleichermaßen kostenlos. Immer.",
  "home.trust3Title": "Pflege zuerst",
  "home.trust3Body":
    "Wir konzentrieren uns auf professionelle Hundepflege — Dienstleistungen, die deinen Hund glücklich, sicher und sozialisiert halten, wenn du nicht da bist.",

  "directory.title": "Hundetagesbetreuung-Verzeichnis",
  "directory.subtitle": "Geprüfte Hundetagesstätten und Betreuungsangebote in ganz Deutschland",
  "directory.resultsCount": "{count} Tagesbetreuungen gefunden",
  "directory.noResults": "Keine Tagesbetreuung entspricht deiner Suche.",
  "directory.noResultsHint": "Versuche eine andere Stadt oder entferne die Filter.",
  "directory.clearFilters": "Filter zurücksetzen",
  "directory.filterCategory": "Leistungsart",
  "directory.filterCity": "Stadt",
  "directory.filterRegion": "Bundesland",
  "directory.filterAll": "Alle",
  "directory.filterVerified": "Nur geprüfte",
  "directory.sort": "Sortieren nach",
  "directory.sortRelevance": "Relevanz",
  "directory.sortNewest": "Neueste",
  "directory.sortAZ": "A–Z",
  "directory.searchPlaceholder": "Nach Name, Stadt oder Leistung suchen…",
  "directory.apply": "Filter anwenden",

  "listing.verified": "Geprüft",
  "listing.viewProfile": "Profil ansehen",
  "listing.website": "Webseite",
  "listing.phone": "Telefon",
  "listing.email": "E-Mail",
  "listing.address": "Adresse",
  "listing.hours": "Öffnungszeiten",
  "listing.closed": "Geschlossen",
  "listing.open": "Geöffnet",
  "listing.categories": "Leistungen",
  "listing.related": "Ähnliche Tagesbetreuungen",
  "listing.report": "Meldung zu diesem Eintrag machen",
  "listing.contactShelter": "Anbieter kontaktieren",
  "listing.about": "Über diesen Anbieter",
  "listing.location": "Standort",
  "listing.getDirections": "Route planen",

  "articles.title": "Hunderatgeber & Tipps",
  "articles.subtitle": "Expertenwissen für Hundebesitzer — von der richtigen Tagesbetreuung bis zur Hundegesundheit",
  "articles.readMore": "Artikel lesen",
  "articles.related": "Weitere Artikel",
  "articles.backToArticles": "Alle Artikel",
  "articles.empty": "Noch keine Artikel — schaue bald wieder vorbei.",

  "article.published": "Veröffentlicht",
  "article.updated": "Aktualisiert",

  "fallback.notice":
    "Dieser Inhalt wird auf Englisch angezeigt, da er noch nicht in deine Sprache übersetzt wurde.",

  "pagination.previous": "Zurück",
  "pagination.next": "Weiter",

  "footer.tagline": "Hilft Hundebesitzern, vertrauenswürdige Betreuung in ganz Deutschland zu finden.",
  "footer.explore": "Entdecken",
  "footer.information": "Informationen",
  "footer.legal": "Rechtliches",
  "footer.privacy": "Datenschutz",
  "footer.terms": "Nutzungsbedingungen",
  "footer.disclaimer": "Haftungsausschluss",

  "common.language": "Sprache",
  "common.category": "Kategorie",
  "common.notFound": "Seite nicht gefunden",
  "common.notFoundBody":
    "Die gesuchte Seite existiert nicht oder wurde verschoben.",
  "common.backHome": "Zur Startseite",
  "common.error": "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
};

const DICTIONARIES: Record<string, Dict> = { de };

export function createTranslator(locale: string) {
  const dict = DICTIONARIES[locale] ?? {};
  return (key: DictKey, vars?: Record<string, string | number>): string => {
    let value = dict[key] ?? en[key];
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        value = value.replaceAll(`{${k}}`, String(v));
      }
    }
    return value;
  };
}

export type Translator = ReturnType<typeof createTranslator>;
