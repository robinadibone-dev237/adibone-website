import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutPage } from "@/components/pages/AboutPage";
import { AfricaPage } from "@/components/pages/AfricaPage";
import { CareersPage } from "@/components/pages/CareersPage";
import { ContactPage } from "@/components/pages/ContactPage";
import { LegalPage } from "@/components/pages/LegalPage";
import { ExpertiseListing, IndustriesListing, InsightsListing, StoriesListing } from "@/components/pages/Listings";
import { isLocale, locales, sectionFromSegment, sectionPath, sections, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { africaContent } from "@/lib/africa-content";
import { entityOrigin, isEntity } from "@/lib/entity";
import { cleanDescription, withXDefault } from "@/lib/seo";

type Params = Promise<{ entity: string; locale: string; section: string }>;

// Every section in every language is pre-rendered (entity and locale come from the parent layout).
// Rebuilt on publish by the Sanity webhook, hourly at worst (see src/sanity/client.ts).
export const revalidate = 3600;
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return [];
  const locale: Locale = params.locale;
  return Object.values(sections).map((slugs) => ({ section: slugs[locale] }));
}

async function resolve(params: Params) {
  const { entity, locale, section: segment } = await params;
  if (!isEntity(entity) || !isLocale(locale)) return null;
  const section = sectionFromSegment(locale, segment);
  return section ? { entity, locale, section } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const t = getDictionary(r.locale);
  const s = getPageStrings(r.locale);
  const titles: Record<string, string> = {
    ...t.nav,
    insights: t.menu.blog,
    legal: s.legal.pages.notice,
    africa: africaContent[r.locale].title,
  };
  const descriptions: Partial<Record<string, string>> = {
    expertise: s.listing.expertise,
    industries: s.listing.industries,
    insights: s.listing.insights,
    stories: s.listing.stories,
    careers: s.careers.lead,
    about: s.about.lead,
    contact: s.contact.lead,
    legal: s.legal.descriptions.notice,
    africa: africaContent[r.locale].lead,
  };
  // The Africa page also answers on the France host: search engines are pointed to the Africa one.
  const origin = r.section === "africa" ? entityOrigin("africa") : "";
  return {
    title: titles[r.section],
    description: cleanDescription(descriptions[r.section]),
    alternates: {
      canonical: `${origin}${sectionPath(r.locale, r.section)}`,
      languages: withXDefault(Object.fromEntries(locales.map((l) => [l, `${origin}${sectionPath(l, r.section)}`]))),
    },
  };
}

export default async function SectionPage({ params }: { params: Params }) {
  const r = await resolve(params);
  if (!r) notFound();
  const { entity, locale, section } = r;

  switch (section) {
    case "expertise":
      return <ExpertiseListing locale={locale} entity={entity} />;
    case "industries":
      return <IndustriesListing locale={locale} entity={entity} />;
    case "insights":
      return <InsightsListing locale={locale} entity={entity} />;
    case "stories":
      return <StoriesListing locale={locale} entity={entity} />;
    case "careers":
      return <CareersPage locale={locale} entity={entity} />;
    case "about":
      return <AboutPage locale={locale} entity={entity} />;
    case "contact":
      return <ContactPage locale={locale} entity={entity} />;
    case "legal":
      return <LegalPage locale={locale} entity={entity} page="notice" />;
    case "africa":
      return <AfricaPage locale={locale} entity={entity} />;
  }
}
