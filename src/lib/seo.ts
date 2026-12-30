import type { Locale } from "@/i18n/config";
import type { Entity } from "@/lib/entity";

// hreflang: adds "x-default", the version for visitors whose language is none of ours.
// It is the English page (the site's default language), else the first one available.
export function withXDefault(languages: Partial<Record<string, string>>, xDefault?: string): Record<string, string> {
  const clean = Object.fromEntries(Object.entries(languages).filter((e): e is [string, string] => !!e[1]));
  const fallback = xDefault ?? clean.en ?? Object.values(clean)[0];
  return fallback ? { ...clean, "x-default": fallback } : clean;
}

// Open Graph locale (language_TERRITORY): the Africa site is Cameroonian, the France one French.
export function ogLocale(locale: Locale, entity: Entity): string {
  if (locale === "fr") return entity === "africa" ? "fr_CM" : "fr_FR";
  if (locale === "en") return entity === "africa" ? "en_CM" : "en_GB";
  return "es_ES";
}

// Meta description from editor text: single spaces, no blank ends.
export function cleanDescription(text?: string | null): string | undefined {
  const t = text?.replace(/\s+/g, " ").trim();
  return t || undefined;
}
