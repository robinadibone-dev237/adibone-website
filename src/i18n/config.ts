// Languages and localized URL segments (spec §8 SEO, §9 Languages).
// Adding a language = add it to `locales` and give every section a slug for it.

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export const localeLabels: Record<Locale, string> = { en: "EN", fr: "FR", es: "ES" };

// Section keys are stable in code; only their URL segment changes per language.
export const sections = {
  expertise: { en: "expertise", fr: "expertises", es: "servicios" },
  industries: { en: "industries", fr: "secteurs", es: "sectores" },
  insights: { en: "insights", fr: "publications", es: "publicaciones" },
  stories: { en: "client-stories", fr: "references-clients", es: "casos-de-clientes" },
  careers: { en: "careers", fr: "carrieres", es: "empleo" },
  about: { en: "about", fr: "a-propos", es: "quienes-somos" },
  contact: { en: "contact", fr: "contact", es: "contacto" },
  legal: { en: "legal", fr: "mentions-legales", es: "aviso-legal" },
  africa: { en: "africa", fr: "afrique", es: "africa" },
} as const satisfies Record<string, Record<Locale, string>>;

export type SectionKey = keyof typeof sections;

// Legal pages (note de cadrage §2): the legal notice is the section root,
// the three others are sub-pages, e.g. /fr/mentions-legales/confidentialite.
export const legalPages = {
  privacy: { en: "privacy", fr: "confidentialite", es: "privacidad" },
  cookies: { en: "cookies", fr: "cookies", es: "cookies" },
  accessibility: { en: "accessibility", fr: "accessibilite", es: "accesibilidad" },
} as const satisfies Record<string, Record<Locale, string>>;

export type LegalKey = "notice" | keyof typeof legalPages;

export function legalFromSlug(locale: Locale, slug: string): Exclude<LegalKey, "notice"> | null {
  const entry = Object.entries(legalPages).find(([, slugs]) => slugs[locale] === slug);
  return entry ? (entry[0] as Exclude<LegalKey, "notice">) : null;
}

export function legalPath(locale: Locale, key: LegalKey): string {
  return key === "notice" ? sectionPath(locale, "legal") : sectionPath(locale, "legal", legalPages[key][locale]);
}

export function sectionFromSegment(locale: Locale, segment: string): SectionKey | null {
  const entry = Object.entries(sections).find(([, slugs]) => slugs[locale] === segment);
  return entry ? (entry[0] as SectionKey) : null;
}

export function sectionPath(locale: Locale, section: SectionKey, slug?: string): string {
  const base = `/${locale}/${sections[section][locale]}`;
  return slug ? `${base}/${slug}` : base;
}

// Locale negotiation on first visit: cookie wins, then the browser's Accept-Language.
export function negotiateLocale(cookieValue: string | undefined, acceptLanguage: string | null): Locale {
  if (isLocale(cookieValue)) return cookieValue;
  if (acceptLanguage) {
    const preferred = acceptLanguage
      .split(",")
      .map((part) => {
        const [tag, q] = part.trim().split(";q=");
        return { lang: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 };
      })
      .sort((a, b) => b.q - a.q);
    const match = preferred.find((p) => isLocale(p.lang));
    if (match) return match.lang as Locale;
  }
  return defaultLocale;
}
