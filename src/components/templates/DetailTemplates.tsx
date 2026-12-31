import Image from "next/image";
import Link from "next/link";
import type { PortableTextBlock } from "@portabletext/react";
import { industryHeroes } from "@/assets/hero/industries";
import jobImage from "@/assets/hero/job-team.jpg";
import { serviceHeroes } from "@/assets/hero/services";
import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { legalPath, sectionPath, type Locale } from "@/i18n/config";
import { contractLabel, getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { articleCategoryPhoto } from "@/lib/card-images";
import { mobileUseCases } from "@/lib/mobile-content";
import { industries, serviceLines } from "@/lib/navigation";
import { editAttr } from "@/sanity/edit";
import { urlFor } from "@/sanity/image";
import { ArrowIcon } from "../Icons";
import { TocNav } from "../interactive/TocNav";
import { RichText, richTextHeadings } from "../RichText";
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

const detailStrings: Record<Locale, { onThisPage: string; askTitle: string }> = {
  fr: { onThisPage: "Sur cette page", askTitle: "Un projet en tête ?" },
  en: { onThisPage: "On this page", askTitle: "Have a project in mind?" },
  es: { onThisPage: "En esta página", askTitle: "¿Tiene un proyecto en mente?" },
};

type TocSection = { id: string; title: string };

// Robin's design D1, shared by the expertise and sector pages: the content on the left, and on wide
// screens a column that stays in view with the "On this page" links and a short quote card.
function DetailColumns({
  locale,
  sections,
  quoteHref,
  children,
}: {
  locale: Locale;
  sections: TocSection[];
  quoteHref: string;
  children: React.ReactNode;
}) {
  const t = getDictionary(locale);
  const d = detailStrings[locale];
  return (
    <div className="detail-layout">
      <div className="detail-main">{children}</div>
      <aside className="detail-aside">
        {sections.length > 1 && <TocNav label={d.onThisPage} items={sections} />}
        <div className="ask-card">
          <p className="ask-title">{d.askTitle}</p>
          <Link className="btn btn-accent" href={quoteHref}>
            {t.cta.quote} <ArrowIcon />
          </Link>
        </div>
      </aside>
    </div>
  );
}

// Expertise page: D1 columns, then the other expertise lines in full width.
export function ServiceTemplate({ locale, doc, slug }: { locale: Locale; doc: ServiceDoc; slug: string }) {
  const t = getDictionary(locale);
  const quoteHref = `${sectionPath(locale, "contact")}?service=${encodeURIComponent(slug)}`;
  const mobile = isCustomDevelopment(locale, slug) ? mobileUseCases[locale] : null;
  const sections = [
    doc.challenges && { id: "enjeux", title: t.labels.challenges },
    doc.offer && { id: "offre", title: t.labels.offer },
    mobile && { id: "mobile", title: mobile.title },
    doc.method && { id: "methode", title: t.labels.method },
    doc.technologies?.length && { id: "technologies", title: t.labels.technologies },
    doc.stories?.length && { id: "references", title: t.labels.relatedStories },
  ].filter((s): s is TocSection => !!s);

  return (
    <>
      <PageHero
        eyebrow={t.nav.expertise}
        title={doc.title}
        lead={doc.summary}
        image={heroImageOr(doc.heroImage, serviceHero(locale, slug))}
        edit={editAttr(doc, "heroImage")}
      />
      <div className="container">
        <DetailColumns locale={locale} sections={sections} quoteHref={quoteHref}>
          {doc.challenges && (
            <Block id="enjeux" title={t.labels.challenges}>
              <RichText value={doc.challenges} />
            </Block>
          )}
          {doc.offer && (
            <Block id="offre" title={t.labels.offer} className="block-checks">
              <RichText value={doc.offer} />
            </Block>
          )}
          {mobile && (
            <Block id="mobile" title={mobile.title}>
              <p className="use-cases-intro">{mobile.intro}</p>
              <ul className="grid use-cases">
                {mobile.items.map((item, i) => (
                  <li key={item.title} className="card card-static" data-reveal style={{ "--i": i } as React.CSSProperties}>
                    <h3>{item.title}</h3>
                    <p className="muted">{item.text}</p>
                  </li>
                ))}
              </ul>
            </Block>
          )}
          {doc.method && (
            <Block id="methode" title={t.labels.method}>
              <RichText value={doc.method} />
            </Block>
          )}
          {doc.technologies?.length ? (
            <Block id="technologies" title={t.labels.technologies}>
              <ul className="tags">
                {doc.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </Block>
          ) : null}
          {doc.stories?.length ? (
            <Block id="references" title={t.labels.relatedStories}>
              <StoryCards locale={locale} stories={doc.stories} />
            </Block>
          ) : null}
        </DetailColumns>
        {/* Always a way forward, even before the detailed content is written in Sanity. */}
        <Block title={otherServicesTitle[locale]}>
          <ServiceGrid locale={locale} services={referenceServices(locale, slug)} numbered={false} />
        </Block>
      </div>
      <ContactBand locale={locale} service={slug} />
    </>
  );
}

/* Industry page (x3): challenges, offers, stories. */
export type IndustryDoc = { title: string; summary?: string; challenges?: Rich; services?: LinkCard[]; stories?: StoryCard[] } & WithHero;

// Same for industries: the built-in photo follows the order of the menu reference.
const industryHero = (locale: Locale, slug: string) => industryHeroes[industries.findIndex((i) => i[locale].slug === slug)];

// Sector page: the same D1 columns as an expertise page. Its expertise lines are an editorial list
// (as on the Expertises listing); without a choice in Sanity, all six are listed.
export function IndustryTemplate({ locale, doc, slug }: { locale: Locale; doc: IndustryDoc; slug: string }) {
  const t = getDictionary(locale);
  const services: LinkCard[] = doc.services?.length ? doc.services : referenceServices(locale);
  const sections = [
    doc.challenges && { id: "enjeux", title: t.labels.challenges },
    { id: "expertises", title: t.labels.relatedServices as string },
    doc.stories?.length && { id: "references", title: t.labels.relatedStories },
  ].filter((s): s is TocSection => !!s);
  return (
    <>
      <PageHero
        eyebrow={t.nav.industries}
        title={doc.title}
        lead={doc.summary}
        image={heroImageOr(doc.heroImage, industryHero(locale, slug))}
        edit={editAttr(doc, "heroImage")}
      />
      <div className="container">
        <DetailColumns locale={locale} sections={sections} quoteHref={sectionPath(locale, "contact")}>
          {doc.challenges && (
            <Block id="enjeux" title={t.labels.challenges}>
              <RichText value={doc.challenges} />
            </Block>
          )}
          <Block id="expertises" title={t.labels.relatedServices}>
            <ol className="svc-rows">
              {services.map((s, i) => (
                <li key={s.slug} data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <Link className="svc-row" href={sectionPath(locale, "expertise", s.slug)}>
                    <span className="svc-num" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="svc-text">
                      <h3 className="svc-title">{s.title}</h3>
                      {(s.summary ?? s.excerpt) && <span className="svc-summary">{s.summary ?? s.excerpt}</span>}
                    </span>
                    <ArrowIcon size={22} />
                  </Link>
                </li>
              ))}
            </ol>
          </Block>
          {doc.stories?.length ? (
            <Block id="references" title={t.labels.relatedStories}>
              <StoryCards locale={locale} stories={doc.stories} />
            </Block>
          ) : null}
        </DetailColumns>
      </div>
      <ContactBand locale={locale} />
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

const storyStrings: Record<Locale, { sheet: string; client: string }> = {
  fr: { sheet: "Fiche projet", client: "Client" },
  en: { sheet: "Project sheet", client: "Client" },
  es: { sheet: "Ficha del proyecto", client: "Cliente" },
};

// Client story (Robin's design R1): photo top, the Context / Solution / Result steps as a vertical
// timeline, and a project sheet beside it (client, country, expertise lines, sectors).
export function StoryTemplate({ locale, doc }: { locale: Locale; doc: StoryDoc }) {
  const t = getDictionary(locale);
  const st = storyStrings[locale];
  const client = storyClient(doc);
  const steps = [
    { n: 1, title: t.labels.context, value: doc.context },
    { n: 2, title: t.labels.solution, value: doc.solution },
    { n: 3, title: t.labels.result, value: doc.result },
  ].filter((s) => s.value);
  // No photo set in Sanity: the photo of the story's first expertise line.
  const fallbackPhoto = doc.services?.[0] ? serviceHero(locale, doc.services[0].slug) : undefined;
  return (
    <>
      <PageHero
        eyebrow={[t.nav.stories, doc.country].filter(Boolean).join(" · ")}
        title={doc.title}
        image={heroImageOr(doc.heroImage, fallbackPhoto)}
        edit={editAttr(doc, "heroImage")}
      />
      <div className="container section story-layout">
        <ol className="story-steps">
          {steps.map((step, i) => (
            <li key={step.n} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <span className="story-num" aria-hidden="true">
                0{step.n}
              </span>
              <div>
                <h2>{step.title}</h2>
                <RichText value={step.value} />
              </div>
            </li>
          ))}
        </ol>
        <aside className="story-sheet" data-reveal="right">
          <p className="toc-label">{st.sheet}</p>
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
          <dl>
            {client && (
              <div>
                <dt>{st.client}</dt>
                <dd>{client}</dd>
              </div>
            )}
            {doc.country && (
              <div>
                <dt>{t.labels.country}</dt>
                <dd>{doc.country}</dd>
              </div>
            )}
            {doc.services?.length ? (
              <div>
                <dt>{t.nav.expertise}</dt>
                <dd>
                  {doc.services.map((s) => (
                    <Link key={s.slug} href={sectionPath(locale, "expertise", s.slug)}>
                      {s.title}
                    </Link>
                  ))}
                </dd>
              </div>
            ) : null}
            {doc.industries?.length ? (
              <div>
                <dt>{t.nav.industries}</dt>
                <dd>
                  {doc.industries.map((i) => (
                    <Link key={i.slug} href={sectionPath(locale, "industries", i.slug)}>
                      {i.title}
                    </Link>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </aside>
      </div>
      <ContactBand locale={locale} />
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
  // Top photo: the Sanity top photo, else the article's main image (then not repeated below), else the category photo.
  const mainInHero = !doc.heroImage?.asset && !!doc.mainImage?.asset;
  const heroPhoto = doc.heroImage?.asset ? doc.heroImage : mainInHero ? doc.mainImage : articleCategoryPhoto(doc.category);
  const headings = richTextHeadings(doc.body);

  return (
    <>
      <PageHero
        eyebrow={t.nav.insights}
        title={doc.title}
        lead={doc.excerpt}
        image={heroPhoto}
        edit={editAttr(doc, mainInHero ? "mainImage" : "heroImage")}
      >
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
      {/* Reading column on the left; on wide screens a column that stays in view with the article's
          sections, the author and the LinkedIn share button. */}
      <div className="container section article-layout">
        <article className="article-body">
          {doc.mainImage?.asset && !mainInHero && (
            <Image
              src={urlFor(doc.mainImage).width(1600).url()}
              alt={doc.mainImage.alt ?? ""}
              width={1600}
              height={900}
              priority
              sizes="(max-width: 1000px) 100vw, 760px"
              style={{ marginBottom: 32 }}
              data-sanity={editAttr(doc, "mainImage")}
            />
          )}
          <RichText value={doc.body} />
        </article>
        <aside className="article-aside">
          {headings.length > 1 && <TocNav label={detailStrings[locale].onThisPage} items={headings} />}
          {doc.author && (
            <div className="author-card">
              {doc.author.photo?.asset && (
                <Image src={urlFor(doc.author.photo).width(112).height(112).url()} alt="" width={56} height={56} />
              )}
              <div>
                <p className="author-name">{doc.author.name}</p>
                {doc.author.role && <p className="muted">{doc.author.role}</p>}
              </div>
            </div>
          )}
          <a className="btn btn-secondary" href={share} target="_blank" rel="noopener noreferrer">
            {t.labels.share}
          </a>
        </aside>
      </div>
      {doc.related?.length ? (
        <div className="container">
          <Block title={t.labels.relatedArticles}>
            <LinkCards locale={locale} section="insights" items={doc.related} />
          </Block>
        </div>
      ) : null}
      <ContactBand locale={locale} />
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
      <PageHero eyebrow={t.nav.careers} title={doc.title} image={heroImageOr(doc.heroImage, jobImage)} edit={editAttr(doc, "heroImage")}>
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
      {/* Description on the left, a job sheet that stays in view on the right, the form below. */}
      <div className="container section job-layout">
        <div className="prose job-description">
          <RichText value={doc.description} />
        </div>
        <aside className="story-sheet job-sheet" data-reveal="right">
          <p className="toc-label">{jobStrings[locale].sheet}</p>
          <dl>
            {doc.location && (
              <div>
                <dt>{t.labels.location}</dt>
                <dd>{doc.location}</dd>
              </div>
            )}
            {doc.contract && (
              <div>
                <dt>{t.labels.contract}</dt>
                <dd>{contractLabel(locale, doc.contract)}</dd>
              </div>
            )}
          </dl>
          {open ? (
            <a className="btn btn-accent" href="#apply">
              {t.cta.apply} <ArrowIcon />
            </a>
          ) : (
            <p className="empty-state">
              {t.labels.closed} <Link href={sectionPath(locale, "careers")}>{t.nav.careers}</Link>
            </p>
          )}
        </aside>
      </div>
      {open && (
        <section id="apply" className="section section-tint apply-band">
          <div className="container apply-layout">
            <div className="apply-intro" data-reveal="left">
              <p className="eyebrow">{t.nav.careers}</p>
              <p className="apply-heading" aria-hidden="true">
                {s.form.applyTitle}
              </p>
              <p className="lead">{doc.title}</p>
            </div>
            <div className="form-card">
              <ApplicationForm strings={s.form} job={doc.title} privacyHref={legalPath(locale, "privacy")} title={s.form.applyTitle} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

const jobStrings: Record<Locale, { sheet: string }> = {
  fr: { sheet: "Le poste" },
  en: { sheet: "The job" },
  es: { sheet: "El puesto" },
};
