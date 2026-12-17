import Image from "next/image";
import Link from "next/link";
import heroImage from "@/assets/hero/home-team.jpg";
import { ArrowIcon } from "@/components/Icons";
import { CountUp } from "@/components/interactive/CountUp";
import { ServiceGrid, StoryCards, serviceIconFor, type StoryCard } from "@/components/templates/shared";
import { isLocale, sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { entityOrigin, isEntity, type Entity } from "@/lib/entity";
import { serviceLines } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { homeQuery } from "@/sanity/queries";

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
  const home = await sanityFetch<Home>(homeQuery, { locale, entity }, null);

  const services = home?.services?.length
    ? home.services.map((s) => ({ ...s, icon: serviceIconFor(locale, s.slug) }))
    : serviceLines.map((s) => ({ ...s[locale], icon: s.icon }));
  const figures = home?.keyFigures?.length ? home.keyFigures : t.home.figures;

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <Image className="hero-photo" src={heroImage} alt="" fill priority placeholder="blur" sizes="100vw" />
        <div className="hero-bands" aria-hidden="true">
          <span className="band-orange" />
        </div>
        <div className="container hero-inner">
          <p className="eyebrow eyebrow-light">{t.home.eyebrow}</p>
          <h1>{home?.heroTitle ?? t.home.title}</h1>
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

      {/* Service lines */}
      <section className="section container" aria-labelledby="home-expertise">
        <SectionHead eyebrow={t.home.expertiseEyebrow} title={t.home.expertiseTitle} id="home-expertise" />
        <ServiceGrid locale={locale} services={services} />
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

      {/* Key figures */}
      <section className="figures" aria-label={t.home.figuresEyebrow}>
        <div className="container">
          <p className="eyebrow eyebrow-light">{t.home.figuresEyebrow}</p>
          <dl className="figures-grid">
            {figures.map((f, i) => (
              <div key={f.label} className="figure" data-reveal style={{ "--i": i } as React.CSSProperties}>
                <dt>{f.label}</dt>
                <dd>
                  <CountUp value={f.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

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

      {/* Final call to action */}
      <section className="section container">
        <div className="cta-band" data-reveal>
          <div>
            <h2>{t.home.finalTitle}</h2>
            <p>{t.home.finalText}</p>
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
    <a className={`entity-card entity-${target}`} href={href} data-reveal>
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
