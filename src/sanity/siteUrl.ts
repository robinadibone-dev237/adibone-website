import { isLocale, legalPath, sectionPath, type LegalKey, type SectionKey } from "@/i18n/config";

// Public URL of a Sanity document, for the "Voir sur le site" button of the Studio.
// Runs in the browser: the Studio is embedded in the site, so the France origin is the
// current one; Africa-only documents open on the Africa host.
type Doc =
  | { _type?: string; language?: string; slug?: { current?: string }; pageKey?: string; entities?: string[]; entity?: string }
  | null
  | undefined;

const sectionOfType: Record<string, SectionKey> = {
  service: "expertise",
  industry: "industries",
  story: "stories",
  article: "insights",
  job: "careers",
};
const pageKeys: Record<string, SectionKey | LegalKey> = {
  about: "about",
  contact: "contact",
  careers: "careers",
  legal: "notice",
  privacy: "privacy",
  cookies: "cookies",
  accessibility: "accessibility",
  africa: "africa",
};
const legalKeys = new Set<string>(["notice", "privacy", "cookies", "accessibility"]);

function origin(africa: boolean): string {
  const { protocol, hostname, port, origin: current } = window.location;
  if (!africa || hostname.startsWith("africa.")) return current;
  if (hostname === "localhost" || hostname === "127.0.0.1") return `${protocol}//africa.localhost${port ? `:${port}` : ""}`;
  return `${protocol}//${process.env.NEXT_PUBLIC_AFRICA_HOST ?? "africa.adibone-ts.com"}`;
}

export function sitePath(doc: Doc): string | null {
  if (!doc?._type) return null;
  if (doc._type === "entitySettings") return legalPath("fr", "notice");
  const lang = doc.language;
  if (!isLocale(lang)) return null;
  if (doc._type === "homePage") return `/${lang}`;
  if (doc._type === "page") {
    const key = doc.pageKey ? pageKeys[doc.pageKey] : undefined;
    if (!key) return null;
    return legalKeys.has(key) ? legalPath(lang, key as LegalKey) : sectionPath(lang, key as SectionKey);
  }
  const section = sectionOfType[doc._type];
  const slug = doc.slug?.current;
  return section && slug ? sectionPath(lang, section, slug) : null;
}

export function siteUrl(doc: Doc): string | null {
  const path = sitePath(doc);
  if (!path) return null;
  const africaOnly =
    doc?._type === "entitySettings"
      ? doc.entity === "africa"
      : (doc?._type === "page" && doc.pageKey === "africa") || (!!doc?.entities?.length && !doc.entities.includes("france"));
  return `${origin(africaOnly)}${path}`;
}
