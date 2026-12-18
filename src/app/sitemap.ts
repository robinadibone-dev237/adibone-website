import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isLocale, legalPages, legalPath, locales, sectionPath, sections, type Locale, type SectionKey } from "@/i18n/config";
import { entityFromHost, entityOrigin } from "@/lib/entity";
import { industries, serviceLines } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { sitemapQuery } from "@/sanity/queries";

type Doc = { _type: string; language?: string; slug: string; _updatedAt?: string };
type Entry = MetadataRoute.Sitemap[number];

const sectionOfType: Record<string, SectionKey> = {
  service: "expertise",
  industry: "industries",
  story: "stories",
  article: "insights",
  job: "careers",
};

// XML sitemap with hreflang alternates (spec §8 SEO), one per host (France / Africa).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entity = entityFromHost((await headers()).get("host"));
  const origin = entityOrigin(entity);

  // Pages that exist in every language, with their alternates.
  const groups: Record<Locale, string>[] = [
    Object.fromEntries(locales.map((l) => [l, `/${l}`])) as Record<Locale, string>,
    // The Africa subsidiary page is listed on the Africa host only.
    ...(Object.keys(sections) as SectionKey[])
      .filter((s) => s !== "africa" || entity === "africa")
      .map((s) => Object.fromEntries(locales.map((l) => [l, sectionPath(l, s)])) as Record<Locale, string>),
    ...(Object.keys(legalPages) as (keyof typeof legalPages)[]).map(
      (k) => Object.fromEntries(locales.map((l) => [l, legalPath(l, k)])) as Record<Locale, string>,
    ),
    ...serviceLines.map(
      (s) => Object.fromEntries(locales.map((l) => [l, sectionPath(l, "expertise", s[l].slug)])) as Record<Locale, string>,
    ),
    ...industries.map(
      (i) => Object.fromEntries(locales.map((l) => [l, sectionPath(l, "industries", i[l].slug)])) as Record<Locale, string>,
    ),
  ];
  const entries: Entry[] = groups.flatMap((byLocale) =>
    locales.map((l) => ({
      url: `${origin}${byLocale[l]}`,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${origin}${byLocale[x]}`])) },
    })),
  );

  // Sanity documents (services and industries are already listed above).
  const seen = new Set(entries.map((e) => e.url));
  const docs = await sanityFetch<Doc[]>(sitemapQuery, { entity }, []);
  for (const d of docs) {
    const section = sectionOfType[d._type];
    if (!section || !isLocale(d.language)) continue;
    const url = `${origin}${sectionPath(d.language, section, d.slug)}`;
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({ url, lastModified: d._updatedAt });
  }
  return entries;
}
