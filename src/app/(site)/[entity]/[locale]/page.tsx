import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ctaEarth from "@/assets/hero/africa-earth.jpg";
import homeCloud from "@/assets/hero/home-cloud.jpg";
import homeCode from "@/assets/hero/home-code.jpg";
import homeNetwork from "@/assets/hero/home-network.jpg";
import { ArrowIcon, UiIcon } from "@/components/Icons";
import { EntityLocator, type Office } from "@/components/interactive/EntityLocator";
import { HeroSlider } from "@/components/interactive/HeroSlider";
import { CeoSection, TeamSection } from "@/components/pages/People";
import { JsonLd } from "@/components/StructuredData";
import { homeExtra } from "@/lib/home-content";
import { FeaturedPosts } from "@/components/FeaturedPosts";
import { ServiceBento, StoryCards, articleCardData, serviceIconFor, type ArticleCard, type StoryCard } from "@/components/templates/shared";
import { isLocale, locales, sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { entityOrigin, isEntity, type Entity } from "@/lib/entity";
import { getEntityInfo, type EntityInfo } from "@/lib/entity-info";
import { serviceLines } from "@/lib/navigation";
import { withXDefault } from "@/lib/seo";
import { sanityFetch } from "@/sanity/client";
import { homeQuery } from "@/sanity/queries";

type Home = {
  heroTitle?: string;
  heroText?: string;
  keyFigures?: { value: string; label: string }[];
  services?: { title: string; slug: string; summary?: string }[];
  stories?: StoryCard[];
  articles?: ArticleCard[];
} | null;

// The home page's own canonical (the layout's alternates and title are inherited).
export async function generateMetadata({ params }: { params: Promise<{ entity: string; locale: string }> }): Promise<Metadata> {
  const { entity, locale } = await params;
  if (!isEntity(entity) || !isLocale(locale)) return {};
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: withXDefault(Object.fromEntries(locales.map((l) => [l, `/${l}`])), "/"),
    },
  };
}

// Home page blocks (spec §5), in the editorial order of capgemini.com scaled to Adibone:
// hero, service lines, client stories, method, team, CEO, call to action, France / Africa, articles, FAQ.
// Sanity content wins; the dictionary and spec-based fallbacks fill the page until it is loaded.
export default async function HomePage({ params }: { params: Promise<{ entity: string; locale: string }> }) {
  const { entity, locale } = await params;
  if (!isEntity(entity) || !isLocale(locale)) return null;
  const t = getDictionary(locale);
  const x = homeExtra[locale];
  const [home, offices] = await Promise.all([sanityFetch<Home>(homeQuery, { locale, entity }, null), locatorOffices(locale, entity)]);

  const services = home?.services?.length
    ? home.services.map((s) => ({ ...s, icon: serviceIconFor(locale, s.slug) }))
    : serviceLines.map((s) => ({ ...s[locale], icon: s.icon }));

  return (
    <>
      {/* Hero carousel: the main positioning, then the old site's two messages (cloud, custom development) */}
      <HeroSlider
        labels={x.carousel}
        slides={[
          {
            image: homeNetwork,
            eyebrow: t.home.eyebrow,
            title: home?.heroTitle ?? t.home.title,
            text: home?.heroText ?? t.home.text,
          },
          {
            image: homeCloud,
            ...x.slides[0],
          },
          {
            image: homeCode,
            ...x.slides[1],
          },
        ]}
      />

      {/* Service lines */}
      <section className="section container" aria-labelledby="home-expertise">
        <SectionHead eyebrow={t.home.expertiseEyebrow} title={t.home.expertiseTitle} id="home-expertise" />
        <ServiceBento locale={locale} services={services} />
      </section>

      {/* Scrolling keyword strip, right after the services it summarises (decorative: same words as the cards) */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy}>
              {x.marquee.map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Client stories, right after the services: proof of what we just promised (only once approved stories exist in Sanity) */}
      {home?.stories?.length ? (
        <section className="section container" aria-labelledby="home-stories">
          <SectionHead
            eyebrow={t.home.storiesEyebrow}
            title={t.home.storiesTitle}
            id="home-stories"
            link={{ href: sectionPath(locale, "stories"), label: t.cta.allStories }}
          />
          <div data-reveal>
            <StoryCards locale={locale} stories={home.stories} />
          </div>
        </section>
      ) : null}

      {/* How we work: four steps along a line that draws itself in, on the light tint to separate it from the white blocks */}
      <section className="section-tint" aria-labelledby="home-method">
        <div className="section container method">
          <SectionHead eyebrow={x.method.eyebrow} title={x.method.title} id="home-method" />
          <ol className="method-steps" data-reveal>
            {x.method.steps.map((step, i) => (
              <li key={step.title} className="method-step" style={{ "--i": i } as React.CSSProperties}>
                <span className="method-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="method-dot" aria-hidden="true" />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Our team (old site's group photo and team text) */}
      <TeamSection locale={locale} />

      {/* Who is Eric Pauwawe? */}
      <CeoSection locale={locale} />

      {/* Call to action, full width, over a photo of the Earth that moves slower than the page */}
      <section className="final-cta" aria-labelledby="home-final">
        <span className="final-media" aria-hidden="true">
          <Image className="final-photo" src={ctaEarth} alt="" fill placeholder="blur" sizes="100vw" />
        </span>
        <div className="container final-inner" data-reveal="zoom">
          <div>
            <h2 id="home-final">
              {x.final.title} <span>{x.final.highlight}</span>
            </h2>
            <p>{x.final.text}</p>
          </div>
          <Link className="btn btn-accent" href={sectionPath(locale, "contact")}>
            {t.cta.quote} <ArrowIcon />
          </Link>
        </div>
      </section>

      {/* France / Africa: map and contact card of each company, full width */}
      <section className="section-tint locator-section" aria-labelledby="home-group">
        <div className="container">
          <SectionHead eyebrow={t.home.groupEyebrow} title={t.home.groupTitle} id="home-group" />
        </div>
        <div data-reveal>
          <EntityLocator
            offices={offices}
            initial={entity}
            labels={{ map: x.locator.map, localTime: x.locator.localTime, open: x.locator.open, closed: x.locator.closed }}
          />
        </div>
      </section>

      {/* Latest articles */}
      {home?.articles?.length ? (
        <section className="section container" aria-labelledby="home-insights">
          <SectionHead
            eyebrow={t.home.insightsEyebrow}
            title={t.home.insightsTitle}
            id="home-insights"
            link={{ href: sectionPath(locale, "insights"), label: t.cta.allArticles }}
          />
          <div data-reveal>
            <FeaturedPosts items={home.articles.map((a) => articleCardData(locale, a))} featuredLabel={x.featured} />
          </div>
        </section>
      ) : null}

      {/* FAQ: native <details>, works without JavaScript */}
      <section className="section-tint" aria-labelledby="home-faq">
        <div className="container section faq">
          <div className="faq-intro" data-reveal="left">
            <p className="eyebrow">{x.faq.eyebrow}</p>
            <h2 id="home-faq">{x.faq.title}</h2>
            <p className="muted">{x.faq.text}</p>
            <Link className="btn btn-primary" href={sectionPath(locale, "contact")}>
              {x.faq.cta} <ArrowIcon />
            </Link>
          </div>
          <div className="faq-list" data-reveal="right" style={{ "--i": 1 } as React.CSSProperties}>
            {x.faq.items.map((item, i) => (
              // Same `name`: opening one answer closes the others (exclusive accordion).
              <details key={item.q} className="faq-item" name="home-faq" open={i === 0}>
                <summary>
                  {item.q}
                  <span className="faq-toggle">
                    <UiIcon name="plus" size={16} />
                  </span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: x.faq.items.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />
    </>
  );
}

function SectionHead({ eyebrow, title, id, link }: { eyebrow: string; title: string; id: string; link?: { href: string; label: string } }) {
  return (
    <div className="section-head" data-reveal>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {link && (
        <Link className="link-arrow" href={link.href}>
          {link.label} <ArrowIcon size={14} />
        </Link>
      )}
    </div>
  );
}

// Contact card of each company for the map block. The Africa card leads to the subsidiary page
// on the Africa site (spec §5: promoted from this block).
async function locatorOffices(locale: Locale, current: Entity): Promise<Office[]> {
  const t = getDictionary(locale);
  const l = homeExtra[locale].locator;
  const [fr, af] = await Promise.all([getEntityInfo("france"), getEntityInfo("africa")]);
  const rows = (info: EntityInfo, hours?: string) =>
    [
      info.addressLines.length ? { label: l.address, value: info.addressLines.join(", ") } : null,
      info.phones.length ? { label: l.phone, value: info.phones.join(" · ") } : null,
      hours ? { label: l.hours, value: hours } : null,
    ].filter((r): r is { label: string; value: string } => r !== null);
  return [
    {
      key: "france",
      tab: l.tabs.france,
      flag: "linear-gradient(90deg, #002395 33.3%, #fff 33.3% 66.6%, #ed2939 66.6%)",
      where: t.home.franceWhere,
      name: fr.legalName,
      text: t.home.franceText,
      rows: rows(fr, t.hours),
      timeZone: "Europe/Paris",
      hours: [8, 18],
      href: current === "france" ? sectionPath(locale, "about") : `${entityOrigin("france")}/${locale}`,
      cta: current === "france" ? t.cta.learnMore : t.home.visit,
    },
    {
      key: "africa",
      tab: l.tabs.africa,
      flag: "linear-gradient(90deg, #007a5e 33.3%, #ce1126 33.3% 66.6%, #fcd116 66.6%)",
      // "Douala, Cameroun": the city is the last line of the address.
      where: af.addressLines.length ? `${af.addressLines.at(-1)}, ${t.home.africaWhere}` : t.home.africaWhere,
      name: "Adibone Technology Services",
      badge: "AFRICA",
      text: t.home.africaText,
      // Same opening hours as France (Robin, 2026-12-29), in Douala local time.
      rows: rows(af, t.hours),
      timeZone: "Africa/Douala",
      hours: [8, 18],
      href: `${entityOrigin("africa")}${sectionPath(locale, "africa")}`,
      cta: t.cta.learnMore,
    },
  ];
}
