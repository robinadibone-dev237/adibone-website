import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { FilterList, type FilterGroup, type FilterItem } from "@/components/interactive/FilterList";
import { ServiceList } from "@/components/interactive/ServiceList";
import { serviceHeroes } from "@/assets/hero/services";
import { industryHeroes } from "@/assets/hero/industries";
import expertiseImage from "@/assets/hero/expertise-circuit.jpg";
import industriesImage from "@/assets/hero/industries-markets.jpg";
import insightsImage from "@/assets/hero/insights-blog.jpg";
import storiesImage from "@/assets/hero/stories-meeting.jpg";
import {
  ContactBand,
  PageHero,
  articleCardData,
  serviceIconFor,
  storyCardData,
  type ArticleCard,
  type StoryCard,
} from "@/components/templates/shared";
import { sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import type { Entity } from "@/lib/entity";
import { industries as industryLines, serviceLines } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { articlesListQuery, listQuery, storiesListQuery } from "@/sanity/queries";

type Card = { title: string; slug: string; summary?: string };
type Args = { locale: Locale; entity: Entity };

/* Expertise: the six service lines (Sanity, or the menu reference while it is empty). */
export async function ExpertiseListing({ locale, entity }: Args) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const items = await sanityFetch<Card[]>(listQuery, { type: "service", locale, entity }, []);
  const services = items.length
    ? items.map((i) => ({ ...i, icon: serviceIconFor(locale, i.slug) }))
    : serviceLines.map((l) => ({ ...l[locale], icon: l.icon }));
  return (
    <>
      <PageHero eyebrow={t.home.expertiseEyebrow} title={t.nav.expertise} lead={s.listing.expertise} image={expertiseImage} />
      <div className="container section">
        <ServiceList
          items={services.map((x) => ({
            title: x.title,
            slug: x.slug,
            summary: x.summary,
            href: sectionPath(locale, "expertise", x.slug),
            photo: serviceHeroes[x.icon],
          }))}
        />
      </div>
      <ContactBand locale={locale} />
    </>
  );
}

/* Industries: three sectors. */
export async function IndustriesListing({ locale, entity }: Args) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const items = await sanityFetch<Card[]>(listQuery, { type: "industry", locale, entity }, []);
  const refSummary = (slug: string) => industryLines.find((i) => i[locale].slug === slug)?.[locale].summary;
  // The built-in photo of the sector (same as its page top), by its place in the menu reference.
  const industryPhoto = (slug: string, n: number) => {
    const k = industryLines.findIndex((i) => i[locale].slug === slug);
    return industryHeroes[k >= 0 ? k : n % industryHeroes.length];
  };
  const list = (
    items.length
      ? items
      : industryLines.map((i) => ({ title: i[locale].title, slug: i[locale].slug, summary: undefined as string | undefined }))
  ).map((i) => ({ ...i, summary: i.summary || refSummary(i.slug) }));
  return (
    <>
      <PageHero eyebrow={t.nav.industries} title={t.nav.industries} lead={s.listing.industries} image={industriesImage} />
      <div className="container section">
        {/* Reveal on the whole row: on a column it would delay the widening on hover. */}
        <ul className="industry-cols" data-reveal>
          {list.map((i, n) => (
            <li key={i.slug} className="industry-col">
              <Link className="industry-card" href={sectionPath(locale, "industries", i.slug)}>
                <Image
                  className="industry-photo"
                  src={industryPhoto(i.slug, n)}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes="(min-width: 900px) 50vw, 100vw"
                />
                <span className="industry-body">
                  <span className="industry-num" aria-hidden="true">
                    {String(n + 1).padStart(2, "0")}
                  </span>
                  <h2 className="industry-title">{i.title}</h2>
                  {i.summary && <span className="industry-summary">{i.summary}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <ContactBand locale={locale} />
    </>
  );
}

type StoryListItem = StoryCard & { industries?: { title: string; slug: string }[] | null };

/* Client stories with filters by service, industry and country. */
export async function StoriesListing({ locale, entity }: Args) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const stories = await sanityFetch<StoryListItem[]>(storiesListQuery, { locale, entity }, []);

  const items: FilterItem[] = stories.map((st) => ({
    ...storyCardData(locale, st),
    facets: {
      service: st.services?.map((x) => x.slug) ?? [],
      industry: st.industries?.map((x) => x.slug) ?? [],
      country: st.country ? [st.country] : [],
    },
  }));
  const groups: FilterGroup[] = [
    { id: "service", label: s.filters.service, options: uniqueOptions(stories.flatMap((st) => st.services ?? [])) },
    { id: "industry", label: s.filters.industry, options: uniqueOptions(stories.flatMap((st) => st.industries ?? [])) },
    {
      id: "country",
      label: s.filters.country,
      options: uniqueOptions(stories.filter((st) => st.country).map((st) => ({ slug: st.country!, title: st.country! }))),
    },
  ];

  return (
    <>
      <PageHero eyebrow={t.nav.insights} title={t.nav.stories} lead={s.listing.stories} image={storiesImage} />
      <div className="container section">
        {items.length ? (
          <FilterList items={items} groups={groups} strings={s.filters} variant="story" tiles />
        ) : (
          <p className="empty-state">{s.listing.emptyStories}</p>
        )}
      </div>
      <ContactBand locale={locale} />
    </>
  );
}

/* Expert blog with category filter. */
export async function InsightsListing({ locale, entity }: Args) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const articles = await sanityFetch<ArticleCard[]>(articlesListQuery, { locale, entity }, []);

  const items: FilterItem[] = articles.map((a) => ({
    ...articleCardData(locale, a),
    facets: { category: a.category ? [a.category] : [] },
  }));
  const used = new Set(articles.map((a) => a.category).filter(Boolean));
  const groups: FilterGroup[] = [
    {
      id: "category",
      label: s.filters.category,
      options: Object.entries(s.categories)
        .filter(([k]) => used.has(k))
        .map(([value, label]) => ({ value, label })),
    },
  ];

  return (
    <>
      <PageHero eyebrow={t.nav.insights} title={t.menu.blog} lead={s.listing.insights} image={insightsImage}>
        <p>
          <Link className="link-arrow" href={sectionPath(locale, "stories")}>
            {t.nav.stories} <ArrowIcon size={14} />
          </Link>
        </p>
      </PageHero>
      <div className="container section">
        {items.length ? (
          <FilterList items={items} groups={groups} strings={s.filters} featureFirst tiles />
        ) : (
          <p className="empty-state">{s.listing.emptyInsights}</p>
        )}
      </div>
    </>
  );
}

function uniqueOptions(list: { slug: string; title: string }[]) {
  const map = new Map(list.map((x) => [x.slug, x.title]));
  return [...map].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
}
