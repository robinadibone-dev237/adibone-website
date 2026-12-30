import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SetAlternates, type AlternatePaths } from "@/components/interactive/Alternates";
import { LegalPage } from "@/components/pages/LegalPage";
import { JsonLd, articleLd, jobPostingLd } from "@/components/StructuredData";
import {
  ArticleTemplate,
  IndustryTemplate,
  JobTemplate,
  ServiceTemplate,
  StoryTemplate,
  type ArticleDoc,
  type IndustryDoc,
  type JobDoc,
  type ServiceDoc,
  type StoryDoc,
} from "@/components/templates/DetailTemplates";
import {
  isLocale,
  legalFromSlug,
  legalPages,
  legalPath,
  locales,
  sectionFromSegment,
  sectionPath,
  sections,
  type Locale,
  type SectionKey,
} from "@/i18n/config";
import { getPageStrings } from "@/i18n/pages";
import { entityOrigin, isEntity, type Entity } from "@/lib/entity";
import { getEntityInfo } from "@/lib/entity-info";
import { cleanDescription, withXDefault } from "@/lib/seo";
import { industries, serviceLines } from "@/lib/navigation";
import { sectionTypes } from "@/lib/sections";
import { sanityFetch } from "@/sanity/client";
import { urlFor } from "@/sanity/image";
import { detailQueries, type DetailType } from "@/sanity/queries";

type Params = Promise<{ entity: string; locale: string; section: string; slug: string }>;
type ShareImage = { asset?: { _ref: string } | null } | null;
type Translation = { language?: string; slug?: string } | null;
type Doc = {
  title: string;
  summary?: string;
  excerpt?: string;
  seo?: { title?: string; description?: string; image?: ShareImage };
  heroImage?: ShareImage;
  mainImage?: ShareImage;
  translations?: Translation[] | null;
} & Record<string, unknown>;

// ISR: pages known in advance (legal pages, the 6 services, the 3 industries) are built at
// deploy time; Sanity documents are rendered on first visit, then cached until the next publish.
export const revalidate = 3600;
// [section] has no layout, so its params do not reach this segment: return section + slug.
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return [];
  const locale: Locale = params.locale;
  const seg = (s: SectionKey) => sections[s][locale];
  return [
    ...Object.values(legalPages).map((s) => ({ section: seg("legal"), slug: s[locale] })),
    ...serviceLines.map((s) => ({ section: seg("expertise"), slug: s[locale].slug })),
    ...industries.map((i) => ({ section: seg("industries"), slug: i[locale].slug })),
  ];
}

// Reference slugs from the menu, used when Sanity has no document (yet) or no linked translation.
const reference: Partial<Record<SectionKey, Record<Locale, { slug: string; title: string; summary?: string }>[]>> = {
  expertise: serviceLines,
  industries,
};

function referenceEntry(section: SectionKey, locale: Locale, slug: string) {
  return reference[section]?.find((e) => e[locale].slug === slug);
}

function alternatesFor(section: SectionKey, locale: Locale, slug: string, translations?: Translation[] | null): AlternatePaths {
  const paths: AlternatePaths = { [locale]: sectionPath(locale, section, slug) };
  const ref = referenceEntry(section, locale, slug);
  for (const l of locales) {
    const fromSanity = translations?.find((tr) => tr?.language === l)?.slug;
    const target = fromSanity ?? ref?.[l].slug;
    if (target) paths[l] = sectionPath(l, section, target);
  }
  return paths;
}

async function load(params: Params) {
  const { entity, locale, section: segment, slug } = await params;
  if (!isEntity(entity) || !isLocale(locale)) return null;
  const section = sectionFromSegment(locale, segment);
  if (!section) return null;

  if (section === "legal") {
    const legal = legalFromSlug(locale, slug);
    return legal ? { kind: "legal" as const, entity, locale, legal } : null;
  }

  const type = sectionTypes[section] as DetailType | undefined;
  if (!type) return null;
  let doc = await sanityFetch<Doc | null>(detailQueries[type], { slug, locale, entity }, null);
  // Services and industries always exist (menu reference), even before their Sanity page.
  const ref = referenceEntry(section, locale, slug);
  if (!doc && ref) doc = { title: ref[locale].title, summary: ref[locale].summary };
  // A Sanity page without a summary still gets the reference one as its lead.
  else if (doc && !doc.summary && ref?.[locale].summary) doc = { ...doc, summary: ref[locale].summary };
  if (!doc) return null;
  return {
    kind: "doc" as const,
    entity: entity as Entity,
    locale: locale as Locale,
    section,
    type,
    slug,
    doc,
    alternates: alternatesFor(section, locale, slug, doc.translations),
  };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  if (data.kind === "legal") {
    const s = getPageStrings(data.locale);
    return {
      title: s.legal.pages[data.legal],
      description: cleanDescription(s.legal.descriptions[data.legal]),
      alternates: {
        canonical: legalPath(data.locale, data.legal),
        languages: withXDefault(Object.fromEntries(locales.map((l) => [l, legalPath(l, data.legal)]))),
      },
    };
  }
  const { doc, alternates, locale, section, slug } = data;
  // Link preview: the "Share image" of the SEO block, else the header photo, else the default logo card.
  const share = [doc.seo?.image, doc.heroImage, doc.mainImage].find((img) => img?.asset);
  const images = share ? [{ url: urlFor(share).width(1200).height(630).fit("crop").url(), width: 1200, height: 630 }] : undefined;
  const title = doc.seo?.title ?? doc.title;
  const description = cleanDescription(doc.seo?.description ?? doc.summary ?? doc.excerpt);
  const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: sectionPath(locale, section, slug), languages: withXDefault(alternates) },
  };
  // Only set openGraph/twitter when this page has something of its own: a key set to undefined
  // would wipe the preview inherited from the layout (logo card) instead of keeping it.
  if (images || data.type === "article") {
    metadata.openGraph = { title, description, ...(data.type === "article" ? { type: "article" } : {}), ...(images ? { images } : {}) };
  }
  if (images) metadata.twitter = { card: "summary_large_image", images };
  return metadata;
}

export default async function DetailPage({ params }: { params: Params }) {
  const data = await load(params);
  if (!data) notFound();
  if (data.kind === "legal") return <LegalPage locale={data.locale} entity={data.entity} page={data.legal} />;

  const { entity, locale, section, type, slug, doc, alternates } = data;
  const url = `${entityOrigin(entity)}${sectionPath(locale, section, slug)}`;
  return (
    <>
      <SetAlternates paths={alternates} />
      {await renderTemplate()}
    </>
  );

  async function renderTemplate() {
    switch (type) {
      case "service":
        return <ServiceTemplate locale={locale} doc={doc as unknown as ServiceDoc} slug={slug} />;
      case "industry":
        return <IndustryTemplate locale={locale} doc={doc as unknown as IndustryDoc} slug={slug} />;
      case "story":
        return <StoryTemplate locale={locale} doc={{ ...(doc as unknown as StoryDoc), slug }} />;
      case "article": {
        const a = doc as unknown as ArticleDoc & { _updatedAt?: string };
        return (
          <>
            <JsonLd
              data={articleLd({
                url,
                entity,
                title: a.title,
                description: a.excerpt,
                published: a.publishedAt,
                modified: a._updatedAt,
                author: a.author?.name,
                image: a.mainImage?.asset ? urlFor(a.mainImage).width(1200).url() : undefined,
              })}
            />
            <ArticleTemplate locale={locale} doc={a} url={url} />
          </>
        );
      }
      case "job": {
        const j = doc as unknown as JobDoc & { _createdAt?: string; plainText?: string };
        const info = await getEntityInfo(entity);
        return (
          <>
            {j.open !== false && (
              <JsonLd
                data={jobPostingLd({
                  title: j.title,
                  description: j.plainText || j.title,
                  posted: j._createdAt,
                  contract: j.contract,
                  location: j.location,
                  entity,
                  info,
                })}
              />
            )}
            <JobTemplate locale={locale} doc={j} />
          </>
        );
      }
    }
  }
}
