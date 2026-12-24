import Link from "next/link";
import type { StaticImageData } from "next/image";
import { serviceHeroes } from "@/assets/hero/services";
import { ArrowIcon } from "@/components/Icons";
import { FilterList, type FilterGroup, type FilterItem } from "@/components/interactive/FilterList";
import expertiseImage from "@/assets/hero/expertise-circuit.jpg";
import industriesImage from "@/assets/hero/industries-markets.jpg";
import { ContactBand, PageHero, ServiceGrid, serviceIconFor, storyClient, type StoryCard } from "@/components/templates/shared";
import { sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import type { Entity } from "@/lib/entity";
import { industries as industryLines, serviceLines, type ServiceIcon } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { urlFor } from "@/sanity/image";
import { articlesListQuery, listQuery, storiesListQuery } from "@/sanity/queries";

type Card = { title: string; slug: string; summary?: string };
type Args = { locale: Locale; entity: Entity };

// Card photo from Sanity (crop and hotspot kept), or a built-in photo on the same subject so that
// no card is left without an image.
type SanityCardImage = { asset?: { _ref: string } | null; lqip?: string | null } | null | undefined;
function cardImage(image: SanityCardImage, fallback: StaticImageData): FilterItem["image"] {
  if (image?.asset) {
    return { src: urlFor(image).width(960).height(600).fit("crop").url(), blur: image.lqip ?? undefined };
  }
  return { src: fallback.src, blur: fallback.blurDataURL };
}

// Built-in photo of each blog category: the expertise photo closest to the subject.
const categoryPhoto: Record<string, ServiceIcon> = {
  "ai-banking": "ai",
  compliance: "compass",
  "digital-africa": "payments",
  "company-news": "cloud",
};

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
        <ServiceGrid locale={locale} services={services} />
        <ContactBand locale={locale} />
      </div>
    </>
  );
}

/* Industries: three sectors. */
export async function IndustriesListing({ locale, entity }: Args) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const items = await sanityFetch<Card[]>(listQuery, { type: "industry", locale, entity }, []);
  const refSummary = (slug: string) => industryLines.find((i) => i[locale].slug === slug)?.[locale].summary;
  const list = (
    items.length
      ? items
      : industryLines.map((i) => ({ title: i[locale].title, slug: i[locale].slug, summary: undefined as string | undefined }))
  ).map((i) => ({ ...i, summary: i.summary || refSummary(i.slug) }));
  return (
    <>
      <PageHero eyebrow={t.nav.industries} title={t.nav.industries} lead={s.listing.industries} image={industriesImage} />
      <div className="container section">
        <ul className="industry-list">
          {list.map((i, n) => (
            <li key={i.slug} data-reveal style={{ "--i": n } as React.CSSProperties}>
              <Link className="industry-row" href={sectionPath(locale, "industries", i.slug)}>
                <span className="industry-num" aria-hidden="true">
                  {String(n + 1).padStart(2, "0")}
                </span>
                <span className="industry-text">
                  <span className="industry-title">{i.title}</span>
                  {i.summary && <span className="muted">{i.summary}</span>}
                </span>
                <ArrowIcon size={22} />
              </Link>
            </li>
          ))}
        </ul>
        <ContactBand locale={locale} />
      </div>
    </>
  );
}

type StoryListItem = StoryCard & {
  image?: SanityCardImage;
  services?: { title: string; slug: string }[] | null;
  industries?: { title: string; slug: string }[] | null;
};

/* Client stories with filters by service, industry and country. */
export async function StoriesListing({ locale, entity }: Args) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const stories = await sanityFetch<StoryListItem[]>(storiesListQuery, { locale, entity }, []);

  const items: FilterItem[] = stories.map((st) => ({
    key: st.slug,
    href: sectionPath(locale, "stories", st.slug),
    title: st.title,
    kicker: [storyClient(st), st.country].filter(Boolean).join(" · "),
    meta: st.services?.map((x) => x.title).join(" · "),
    // Without its own photo, a story takes the photo of its first expertise.
    image: cardImage(st.image, serviceHeroes[st.services?.[0] ? serviceIconFor(locale, st.services[0].slug) : "code"]),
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
      <PageHero eyebrow={t.nav.insights} title={t.nav.stories} lead={s.listing.stories} />
      <div className="container section">
        {items.length ? (
          <FilterList items={items} groups={groups} strings={s.filters} />
        ) : (
          <p className="empty-state">{s.listing.emptyStories}</p>
        )}
        <ContactBand locale={locale} />
      </div>
    </>
  );
}

type ArticleItem = {
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt?: string;
  category?: string;
  author?: { name: string } | null;
  image?: SanityCardImage;
};

/* Expert blog with category filter. */
export async function InsightsListing({ locale, entity }: Args) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const articles = await sanityFetch<ArticleItem[]>(articlesListQuery, { locale, entity }, []);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const categoryLabel = (c?: string) => (c && c in s.categories ? s.categories[c as keyof typeof s.categories] : c);

  const items: FilterItem[] = articles.map((a) => ({
    key: a.slug,
    href: sectionPath(locale, "insights", a.slug),
    title: a.title,
    kicker: categoryLabel(a.category),
    text: a.excerpt,
    meta: [a.publishedAt && date.format(new Date(a.publishedAt)), a.author?.name].filter(Boolean).join(" · "),
    image: cardImage(a.image, serviceHeroes[categoryPhoto[a.category ?? ""] ?? "cloud"]),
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
      <PageHero eyebrow={t.nav.insights} title={t.menu.blog} lead={s.listing.insights}>
        <p>
          <Link className="link-arrow" href={sectionPath(locale, "stories")}>
            {t.nav.stories} <ArrowIcon size={14} />
          </Link>
        </p>
      </PageHero>
      <div className="container section">
        {items.length ? (
          <FilterList items={items} groups={groups} strings={s.filters} featureFirst />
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
