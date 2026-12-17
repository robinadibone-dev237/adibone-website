import Image from "next/image";
import Link from "next/link";
import careersOffice from "@/assets/hero/careers-office.jpg";
import contactCall from "@/assets/hero/contact-call.jpg";
import homeTeam from "@/assets/hero/home-team.jpg";
import zohoLogo from "@/assets/partners/zoho.svg";
import ceoPhoto from "@/assets/team/eric-pauwawe.jpg";
import { ArrowIcon, UiIcon } from "@/components/Icons";
import { SplitWords } from "@/components/SplitWords";
import { JsonLd } from "@/components/StructuredData";
import { homeExtra } from "@/lib/home-content";
import { CountUp } from "@/components/interactive/CountUp";
import { ServiceGrid, StoryCards, serviceIconFor, type StoryCard } from "@/components/templates/shared";
import { isLocale, sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { entityOrigin, isEntity, type Entity } from "@/lib/entity";
import { serviceLines } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { homeQuery } from "@/sanity/queries";

const heroSlides = [homeTeam, careersOffice, contactCall];

type Home = {
  heroTitle?: string;
  heroText?: string;
  keyFigures?: { value: string; label: string }[];
  services?: { title: string; slug: string; summary?: string }[];
  stories?: StoryCard[];
  articles?: { title: string; slug: string; excerpt?: string; publishedAt?: string }[];
} | null;

// Home page blocks (spec §5), in the editorial order of capgemini.com scaled to Adibone:
// hero, service lines, France / Africa, client stories, key figures, articles, final call to action.
// Sanity content wins; the dictionary and spec-based fallbacks fill the page until it is loaded.
export default async function HomePage({ params }: { params: Promise<{ entity: string; locale: string }> }) {
  const { entity, locale } = await params;
  if (!isEntity(entity) || !isLocale(locale)) return null;
  const t = getDictionary(locale);
  const x = homeExtra[locale];
  const home = await sanityFetch<Home>(homeQuery, { locale, entity }, null);

  const services = home?.services?.length
    ? home.services.map((s) => ({ ...s, icon: serviceIconFor(locale, s.slug) }))
    : serviceLines.map((s) => ({ ...s[locale], icon: s.icon }));
  const figures = home?.keyFigures?.length ? home.keyFigures : t.home.figures;

  return (
    <>
      {/* Hero */}
      <section className="hero">
        {/* Three photos cross-fading with a slow zoom (CSS only; one still photo with reduced motion). */}
        {heroSlides.map((src, i) => (
          <Image key={i} className="hero-photo hero-slide" src={src} alt="" fill priority={i === 0} placeholder="blur" sizes="100vw" />
        ))}
        <div className="hero-bands" aria-hidden="true">
          <span className="band-orange" />
        </div>
        <div className="container hero-inner">
          <p className="eyebrow eyebrow-light">{t.home.eyebrow}</p>
          <h1>
            <SplitWords text={home?.heroTitle ?? t.home.title} />
          </h1>
          <p className="hero-text">{home?.heroText ?? t.home.text}</p>
          <div className="actions">
            <Link className="btn btn-accent" href={sectionPath(locale, "contact")}>
              {t.cta.quote} <ArrowIcon />
            </Link>
            <Link className="btn btn-ghost-light" href={sectionPath(locale, "expertise")}>
              {t.cta.expertise}
            </Link>
          </div>
        </div>
      </section>

      {/* Key figures, right under the hero */}
      <section className="stats-band" aria-label={t.home.figuresEyebrow}>
        <dl className="container stats-grid">
          {figures.map((f, i) => (
            <div key={f.label} className="stat" data-reveal style={{ "--i": i } as React.CSSProperties}>
              <dt>{f.label}</dt>
              <dd>
                <CountUp value={f.value} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* About teaser */}
      <section className="section container about-teaser" aria-labelledby="home-about">
        <div className="about-visual" data-reveal="left">
          <span className="about-square" aria-hidden="true" />
          <Image src={ceoPhoto} alt={x.about.photoAlt} placeholder="blur" sizes="(max-width: 899px) 90vw, 460px" className="about-photo" />
          <div className="about-badge">
            <strong>{x.about.badgeYear}</strong>
            <span>{x.about.badgeText}</span>
          </div>
        </div>
        <div data-reveal="right" style={{ "--i": 1 } as React.CSSProperties}>
          <p className="eyebrow">{x.about.eyebrow}</p>
          <h2 id="home-about">{x.about.title}</h2>
          <p className="about-text">{x.about.text}</p>
          <ul className="check-list">
            {x.about.points.map((p) => (
              <li key={p}>
                <span className="check-box"><UiIcon name="check" size={14} /></span>
                {p}
              </li>
            ))}
          </ul>
          <div className="about-footer">
            <Link className="link-underline" href={sectionPath(locale, "about")}>
              {x.about.link} <ArrowIcon size={14} />
            </Link>
            <span className="partner-inline">
              <span>{x.about.partnerLabel}</span>
              <Image src={zohoLogo} alt="Zoho" className="partner-inline-logo" />
            </span>
          </div>
        </div>
      </section>

      {/* Service lines */}
      <section className="section container" aria-labelledby="home-expertise">
        <SectionHead eyebrow={t.home.expertiseEyebrow} title={t.home.expertiseTitle} id="home-expertise" />
        <ServiceGrid locale={locale} services={services} />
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

      {/* How we work: four steps along a line that draws itself in */}
      <section className="section container method" aria-labelledby="home-method">
        <SectionHead eyebrow={x.method.eyebrow} title={x.method.title} id="home-method" />
        <ol className="method-steps" data-reveal>
          {x.method.steps.map((step, i) => (
            <li key={step.title} className="method-step" style={{ "--i": i } as React.CSSProperties}>
              <span className="method-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span className="method-dot" aria-hidden="true" />
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* France / Africa */}
      <section className="section-tint" aria-labelledby="home-group">
        <div className="container section">
          <SectionHead eyebrow={t.home.groupEyebrow} title={t.home.groupTitle} id="home-group" />
          <div className="entity-split">
            <EntityCard locale={locale} current={entity} target="france" />
            <EntityCard locale={locale} current={entity} target="africa" />
          </div>
        </div>
      </section>

      {/* Client stories (only once approved stories exist in Sanity) */}
      {home?.stories?.length ? (
        <section className="section container" aria-labelledby="home-stories">
          <SectionHead eyebrow={t.home.storiesEyebrow} title={t.home.storiesTitle} id="home-stories" link={{ href: sectionPath(locale, "stories"), label: t.cta.allStories }} />
          <div data-reveal>
            <StoryCards locale={locale} stories={home.stories} />
          </div>
        </section>
      ) : null}

      {/* Latest articles */}
      {home?.articles?.length ? (
        <section className="section container" aria-labelledby="home-insights">
          <SectionHead eyebrow={t.home.insightsEyebrow} title={t.home.insightsTitle} id="home-insights" link={{ href: sectionPath(locale, "insights"), label: t.cta.allArticles }} />
          <div className="grid">
            {home.articles.map((a, i) => (
              <Link key={a.slug} className="card card-lift" href={sectionPath(locale, "insights", a.slug)} data-reveal style={{ "--i": i } as React.CSSProperties}>
                {a.publishedAt && (
                  <time className="muted" dateTime={a.publishedAt}>
                    {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(a.publishedAt))}
                  </time>
                )}
                <h3>{a.title}</h3>
                {a.excerpt && <p className="muted">{a.excerpt}</p>}
              </Link>
            ))}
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
                  <span className="faq-toggle"><UiIcon name="plus" size={16} /></span>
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
          mainEntity: x.faq.items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
        }}
      />

      {/* Final call to action, full width, brand name as an outlined watermark */}
      <section className="final-cta" aria-labelledby="home-final">
        <span className="final-watermark" aria-hidden="true">ADIBONE</span>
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

function EntityCard({ locale, current, target }: { locale: Locale; current: Entity; target: Entity }) {
  const t = getDictionary(locale);
  const isFrance = target === "france";
  const href = current === target ? sectionPath(locale, "about") : `${entityOrigin(target)}/${locale}`;
  return (
    <a className={`entity-card entity-${target}`} href={href} data-reveal={isFrance ? "left" : "right"}>
      <span className="entity-where">{isFrance ? t.home.franceWhere : t.home.africaWhere}</span>
      <h3>
        Adibone Technology Services{!isFrance && <> <span className="badge">AFRICA</span></>}
      </h3>
      <p>{isFrance ? t.home.franceText : t.home.africaText}</p>
      <span className="link-arrow">
        {current === target ? t.cta.learnMore : t.home.visit} <ArrowIcon size={14} />
      </span>
    </a>
  );
}
