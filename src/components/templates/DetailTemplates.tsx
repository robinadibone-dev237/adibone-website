import Image from "next/image";
import Link from "next/link";
import type { PortableTextBlock } from "@portabletext/react";
import { industryHeroes } from "@/assets/hero/industries";
import { serviceHeroes } from "@/assets/hero/services";
import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { legalPath, sectionPath, type Locale } from "@/i18n/config";
import { contractLabel, getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { mobileUseCases } from "@/lib/mobile-content";
import { industries, serviceLines } from "@/lib/navigation";
import { urlFor } from "@/sanity/image";
import { RichText } from "../RichText";
import {
  Block,
  ContactBand,
  LinkCards,
  PageHero,
  ServiceGrid,
  StoryCards,
  heroImageOr,
  referenceServices,
  storyClient,
  type LinkCard,
  type SanityHeroImage,
  type StoryCard,
} from "./shared";

const otherServicesTitle: Record<Locale, string> = {
  fr: "Nos autres expertises",
  en: "Our other expertise",
  es: "Nuestros otros servicios",
};

type Rich = PortableTextBlock[] | null | undefined;
type SanityImage = { asset?: { _ref: string }; alt?: string } | null | undefined;
type WithHero = { heroImage?: SanityHeroImage };

/* Expertise page (x6): client challenges, offer, method, technologies, related stories, contact. */
export type ServiceDoc = {
  title: string;
  summary?: string;
  challenges?: Rich;
  offer?: Rich;
  method?: Rich;
  technologies?: string[];
  stories?: StoryCard[];
} & WithHero;

// The mobile section belongs to the Custom development line ("code" icon in the menu reference).
const isCustomDevelopment = (locale: Locale, slug: string) => serviceLines.find((s) => s.icon === "code")?.[locale].slug === slug;

// Each expertise has its own built-in hero photo, found through the menu reference slug.
const serviceHero = (locale: Locale, slug: string) => {
  const icon = serviceLines.find((s) => s[locale].slug === slug)?.icon;
  return icon ? serviceHeroes[icon] : undefined;
};

export function ServiceTemplate({ locale, doc, slug }: { locale: Locale; doc: ServiceDoc; slug: string }) {
  const t = getDictionary(locale);
  return (
    <>
      <PageHero
        eyebrow={t.nav.expertise}
        title={doc.title}
        lead={doc.summary}
        image={heroImageOr(doc.heroImage, serviceHero(locale, slug))}
      />
      <div className="container">
        {doc.challenges && (
          <Block title={t.labels.challenges}>
            <RichText value={doc.challenges} />
          </Block>
        )}
        {doc.offer && (
          <Block title={t.labels.offer}>
            <RichText value={doc.offer} />
          </Block>
        )}
        {isCustomDevelopment(locale, slug) && (
          <Block title={mobileUseCases[locale].title}>
            <p className="use-cases-intro">{mobileUseCases[locale].intro}</p>
            <ul className="grid use-cases">
              {mobileUseCases[locale].items.map((item, i) => (
                <li key={item.title} className="card card-static" data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.text}</p>
                </li>
              ))}
            </ul>
          </Block>
        )}
        {doc.method && (
          <Block title={t.labels.method}>
            <RichText value={doc.method} />
          </Block>
        )}
        {doc.technologies?.length ? (
          <Block title={t.labels.technologies}>
            <ul className="tags">
              {doc.technologies.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </Block>
        ) : null}
        {doc.stories?.length ? (
          <Block title={t.labels.relatedStories}>
            <StoryCards locale={locale} stories={doc.stories} />
          </Block>
        ) : null}
        {/* Always a way forward, even before the detailed content is written in Sanity. */}
        <Block title={otherServicesTitle[locale]}>
          <ServiceGrid locale={locale} services={referenceServices(locale, slug)} numbered={false} />
        </Block>
        <ContactBand locale={locale} service={slug} />
      </div>
    </>
  );
}

/* Industry page (x3): challenges, offers, stories. */
export type IndustryDoc = { title: string; summary?: string; challenges?: Rich; services?: LinkCard[]; stories?: StoryCard[] } & WithHero;

// Same for industries: the built-in photo follows the order of the menu reference.
const industryHero = (locale: Locale, slug: string) => industryHeroes[industries.findIndex((i) => i[locale].slug === slug)];

export function IndustryTemplate({ locale, doc, slug }: { locale: Locale; doc: IndustryDoc; slug: string }) {
  const t = getDictionary(locale);
  return (
    <>
      <PageHero
        eyebrow={t.nav.industries}
        title={doc.title}
        lead={doc.summary}
        image={heroImageOr(doc.heroImage, industryHero(locale, slug))}
      />
      <div className="container">
        {doc.challenges && (
          <Block title={t.labels.challenges}>
            <RichText value={doc.challenges} />
          </Block>
        )}
        {doc.services?.length ? (
          <Block title={t.labels.relatedServices}>
            <LinkCards locale={locale} section="expertise" items={doc.services} />
          </Block>
        ) : (
          <Block title={t.labels.relatedServices}>
            <ServiceGrid locale={locale} services={referenceServices(locale)} numbered={false} />
          </Block>
        )}
        {doc.stories?.length ? (
          <Block title={t.labels.relatedStories}>
            <StoryCards locale={locale} stories={doc.stories} />
          </Block>
        ) : null}
        <ContactBand locale={locale} />
      </div>
    </>
  );
}

/* Client story: context, solution, result. */
export type StoryDoc = StoryCard & {
  logo?: SanityImage;
  context?: Rich;
  solution?: Rich;
  result?: Rich;
  services?: { title: string; slug: string }[];
  industries?: { title: string; slug: string }[];
} & WithHero;

export function StoryTemplate({ locale, doc }: { locale: Locale; doc: StoryDoc }) {
  const t = getDictionary(locale);
  const client = storyClient(doc);
  return (
    <>
      <PageHero eyebrow={t.nav.stories} title={doc.title} image={doc.heroImage}>
        <div className="meta">
          {/* Logo only for named stories, i.e. with the client's written approval. */}
          {!doc.anonymised && doc.logo?.asset && (
            <Image
              src={urlFor(doc.logo).height(64).url()}
              alt={doc.clientName ?? ""}
              width={160}
              height={64}
              style={{ objectFit: "contain", width: "auto" }}
            />
          )}
          {client && <span>{client}</span>}
          {doc.country && (
            <span>
              {t.labels.country} : {doc.country}
            </span>
          )}
        </div>
      </PageHero>
      <div className="container">
        <div className="steps section">
          {[
            { n: 1, title: t.labels.context, value: doc.context },
            { n: 2, title: t.labels.solution, value: doc.solution },
            { n: 3, title: t.labels.result, value: doc.result },
          ].map((step) =>
            step.value ? (
              <div key={step.n} className="card">
                <h3>
                  <span className="num">0{step.n}</span>
                  {step.title}
                </h3>
                <RichText value={step.value} />
              </div>
            ) : null,
          )}
        </div>
        {doc.services?.length || doc.industries?.length ? (
          <ul className="tags">
            {doc.services?.map((s) => (
              <li key={s.slug}>
                <Link href={sectionPath(locale, "expertise", s.slug)}>{s.title}</Link>
              </li>
            ))}
            {doc.industries?.map((i) => (
              <li key={i.slug}>
                <Link href={sectionPath(locale, "industries", i.slug)}>{i.title}</Link>
              </li>
            ))}
          </ul>
        ) : null}
        <ContactBand locale={locale} />
      </div>
    </>
  );
}

/* Article: category, author, date, reading time, LinkedIn sharing, related articles. */
export type ArticleDoc = {
  title: string;
  excerpt?: string;
  publishedAt?: string;
  category?: string;
  mainImage?: SanityImage;
  body?: Rich;
  plainText?: string;
  author?: { name: string; role?: string; photo?: SanityImage; linkedin?: string } | null;
  related?: LinkCard[];
} & WithHero;

export function readingMinutes(text?: string): number {
  const words = text?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function ArticleTemplate({ locale, doc, url }: { locale: Locale; doc: ArticleDoc; url: string }) {
  const t = getDictionary(locale);
  const date = doc.publishedAt ? new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(doc.publishedAt)) : null;
  const share = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  return (
    <>
      <PageHero eyebrow={t.nav.insights} title={doc.title} lead={doc.excerpt} image={doc.heroImage}>
        <div className="meta">
          {doc.author && (
            <span className="author">
              {doc.author.photo?.asset && <Image src={urlFor(doc.author.photo).width(80).height(80).url()} alt="" width={40} height={40} />}
              {t.labels.by} {doc.author.name}
            </span>
          )}
          {date && <time dateTime={doc.publishedAt}>{date}</time>}
          <span>
            {readingMinutes(doc.plainText)} {t.labels.minRead}
          </span>
        </div>
      </PageHero>
      <article className="container section">
        {doc.mainImage?.asset && (
          <Image
            src={urlFor(doc.mainImage).width(1600).url()}
            alt={doc.mainImage.alt ?? ""}
            width={1600}
            height={900}
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            style={{ borderRadius: "var(--radius-lg)", marginBottom: 32 }}
          />
        )}
        <RichText value={doc.body} />
        <p>
          <a className="btn btn-secondary" href={share} target="_blank" rel="noopener noreferrer">
            {t.labels.share}
          </a>
        </p>
        {doc.related?.length ? (
          <Block title={t.labels.relatedArticles}>
            <LinkCards locale={locale} section="insights" items={doc.related} />
          </Block>
        ) : null}
      </article>
    </>
  );
}

/* Job offer with the application form (CV upload). */
export type JobDoc = { title: string; location?: string; contract?: string; open?: boolean; description?: Rich } & WithHero;

export function JobTemplate({ locale, doc }: { locale: Locale; doc: JobDoc }) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const open = doc.open !== false;
  return (
    <>
      <PageHero eyebrow={t.nav.careers} title={doc.title} image={doc.heroImage}>
        <div className="meta">
          {doc.location && (
            <span>
              {t.labels.location} : {doc.location}
            </span>
          )}
          {doc.contract && (
            <span>
              {t.labels.contract} : {contractLabel(locale, doc.contract)}
            </span>
          )}
        </div>
        {open && (
          <p>
            <a className="btn btn-primary" href="#apply">
              {t.cta.apply}
            </a>
          </p>
        )}
      </PageHero>
      <div className="container section job-layout">
        <div className="prose">
          <RichText value={doc.description} />
        </div>
        {open ? (
          <div id="apply" className="form-card">
            <ApplicationForm strings={s.form} job={doc.title} privacyHref={legalPath(locale, "privacy")} title={s.form.applyTitle} />
          </div>
        ) : (
          <p className="empty-state">
            {t.labels.closed} <Link href={sectionPath(locale, "careers")}>{t.nav.careers}</Link>
          </p>
        )}
      </div>
    </>
  );
}
