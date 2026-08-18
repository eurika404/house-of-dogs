// Public UI strings. English is the source of truth; other locales fall back
// to English for any missing key (matching the locale fallback policy).

const en = {
  "nav.home": "Home",
  "nav.directory": "Shelter Directory",
  "nav.articles": "Articles",
  "nav.about": "About",
  "nav.contact": "Contact",
  "nav.menu": "Menu",

  "home.searchTitle": "Find a dog shelter in Germany",
  "home.searchSubtitle":
    "Search verified animal shelters, read adoption guides, and meet your future best friend.",
  "home.searchPlaceholder": "Search by shelter name or city…",
  "home.searchCta": "Search",
  "home.popularCategories": "Browse by category",
  "home.featuredShelters": "Featured shelters",
  "home.featuredSheltersSub": "Hand-picked shelters from across Germany",
  "home.viewAll": "View all",
  "home.latestArticles": "Adoption guides & articles",
  "home.latestArticlesSub": "Everything you need to know before you adopt",
  "home.trustTitle": "Why House of Dogs",
  "home.trust1Title": "Verified shelters",
  "home.trust1Body":
    "Every listed shelter is reviewed by our team before publication.",
  "home.trust2Title": "Free to use",
  "home.trust2Body":
    "Shelters are non-profit. Our directory always will be free for them.",
  "home.trust3Title": "Adoption-first",
  "home.trust3Body":
    "We champion adoption over buying — around 100,000 dogs wait in German shelters every year.",

  "directory.title": "Dog Shelter Directory",
  "directory.subtitle": "Animal shelters and dog rescues across Germany",
  "directory.resultsCount": "{count} shelters found",
  "directory.noResults": "No shelters match your search.",
  "directory.noResultsHint": "Try a different city or clear the filters.",
  "directory.clearFilters": "Clear filters",
  "directory.filterCategory": "Category",
  "directory.filterCity": "City",
  "directory.filterRegion": "State",
  "directory.filterAll": "All",
  "directory.filterVerified": "Verified only",
  "directory.sort": "Sort by",
  "directory.sortRelevance": "Relevance",
  "directory.sortNewest": "Newest",
  "directory.sortAZ": "A–Z",
  "directory.searchPlaceholder": "Search by name, city, or keyword…",
  "directory.apply": "Apply filters",

  "listing.verified": "Verified",
  "listing.viewProfile": "View shelter",
  "listing.website": "Website",
  "listing.phone": "Phone",
  "listing.email": "Email",
  "listing.address": "Address",
  "listing.hours": "Opening hours",
  "listing.closed": "Closed",
  "listing.open": "Open",
  "listing.categories": "Categories",
  "listing.related": "Similar shelters",
  "listing.report": "Report or update this listing",
  "listing.contactShelter": "Contact shelter",
  "listing.about": "About this shelter",
  "listing.location": "Location",
  "listing.getDirections": "Get directions",

  "articles.title": "Articles & Adoption Guides",
  "articles.subtitle": "Practical guides for adopting and caring for shelter dogs",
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

  "footer.tagline": "Helping dogs in German shelters find loving homes.",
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
  "nav.directory": "Tierheim-Verzeichnis",
  "nav.articles": "Ratgeber",
  "nav.about": "Über uns",
  "nav.contact": "Kontakt",
  "nav.menu": "Menü",

  "home.searchTitle": "Finde ein Tierheim in Deutschland",
  "home.searchSubtitle":
    "Suche geprüfte Tierheime, lies Adoptionsratgeber und lerne deinen neuen besten Freund kennen.",
  "home.searchPlaceholder": "Tierheim oder Stadt suchen…",
  "home.searchCta": "Suchen",
  "home.popularCategories": "Nach Kategorie stöbern",
  "home.featuredShelters": "Empfohlene Tierheime",
  "home.featuredSheltersSub": "Handverlesene Tierheime aus ganz Deutschland",
  "home.viewAll": "Alle ansehen",
  "home.latestArticles": "Adoptionsratgeber & Artikel",
  "home.latestArticlesSub": "Alles, was du vor der Adoption wissen musst",
  "home.trustTitle": "Warum House of Dogs",
  "home.trust1Title": "Geprüfte Tierheime",
  "home.trust1Body":
    "Jedes gelistete Tierheim wird vor Veröffentlichung von unserem Team geprüft.",
  "home.trust2Title": "Kostenlos nutzbar",
  "home.trust2Body":
    "Tierheime sind gemeinnützig — unser Verzeichnis ist für sie immer kostenlos.",
  "home.trust3Title": "Adoption zuerst",
  "home.trust3Body":
    "Wir setzen uns für Adoption statt Kauf ein — rund 100.000 Hunde warten jährlich in deutschen Tierheimen.",

  "directory.title": "Tierheim-Verzeichnis",
  "directory.subtitle": "Tierheime und Hunde-Rettungsorganisationen in Deutschland",
  "directory.resultsCount": "{count} Tierheime gefunden",
  "directory.noResults": "Keine Tierheime entsprechen deiner Suche.",
  "directory.noResultsHint": "Versuche eine andere Stadt oder entferne die Filter.",
  "directory.clearFilters": "Filter zurücksetzen",
  "directory.filterCategory": "Kategorie",
  "directory.filterCity": "Stadt",
  "directory.filterRegion": "Bundesland",
  "directory.filterAll": "Alle",
  "directory.filterVerified": "Nur geprüfte",
  "directory.sort": "Sortieren nach",
  "directory.sortRelevance": "Relevanz",
  "directory.sortNewest": "Neueste",
  "directory.sortAZ": "A–Z",
  "directory.searchPlaceholder": "Nach Name, Stadt oder Stichwort suchen…",
  "directory.apply": "Filter anwenden",

  "listing.verified": "Geprüft",
  "listing.viewProfile": "Tierheim ansehen",
  "listing.website": "Webseite",
  "listing.phone": "Telefon",
  "listing.email": "E-Mail",
  "listing.address": "Adresse",
  "listing.hours": "Öffnungszeiten",
  "listing.closed": "Geschlossen",
  "listing.open": "Geöffnet",
  "listing.categories": "Kategorien",
  "listing.related": "Ähnliche Tierheime",
  "listing.report": "Meldung zu diesem Eintrag machen",
  "listing.contactShelter": "Tierheim kontaktieren",
  "listing.about": "Über dieses Tierheim",
  "listing.location": "Standort",
  "listing.getDirections": "Route planen",

  "articles.title": "Ratgeber & Adoptionsguides",
  "articles.subtitle": "Praktische Guides für Adoption und Pflege von Schutzhunden",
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

  "footer.tagline": "Wir helfen Hunden in deutschen Tierheimen, ein Zuhause zu finden.",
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
