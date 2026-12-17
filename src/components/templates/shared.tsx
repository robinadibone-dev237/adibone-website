import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { serviceLines, type ServiceIcon } from "@/lib/navigation";
import { ArrowIcon, ServiceGlyph } from "../Icons";
import { SplitWords } from "../SplitWords";

export type StoryCard = {
  title: string;
  slug: string;
  clientName?: string;
  anonymised?: boolean;
  anonymousLabel?: string;
  country?: string;
};

export type LinkCard = { title: string; slug: string; summary?: string; excerpt?: string };

// Never shows a client name without written approval: anonymised stories use their label.
export function storyClient(story: StoryCard): string | undefined {
  return story.anonymised ? story.anonymousLabel : story.clientName;
}

// `image`: optional photo background (shown in black and white under a brand-blue veil, white text).
export function PageHero({ eyebrow, title, lead, image, children }: { eyebrow?: string; title: string; lead?: string; image?: StaticImageData; children?: React.ReactNode }) {
  return (
    <section className={`page-hero section${image ? " page-hero-photo" : ""}`}>
      {image && <Image className="hero-photo" src={image} alt="" fill priority placeholder="blur" sizes="100vw" />}
      <div className="page-hero-band" aria-hidden="true" />
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>
          <SplitWords text={title} />
        </h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function Block({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section className="block" id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function StoryCards({ locale, stories }: { locale: Locale; stories?: StoryCard[] }) {
  if (!stories?.length) return null;
  return (
    <div className="grid">
      {stories.map((s) => (
        <Link key={s.slug} className="card" href={sectionPath(locale, "stories", s.slug)}>
          <p className="muted">{[storyClient(s), s.country].filter(Boolean).join(" · ")}</p>
          <h3>{s.title}</h3>
        </Link>
      ))}
    </div>
  );
}

export function LinkCards({ locale, section, items }: { locale: Locale; section: "expertise" | "industries" | "insights"; items?: LinkCard[] }) {
  if (!items?.length) return null;
  return (
    <div className="grid">
      {items.map((i) => (
        <Link key={i.slug} className="card" href={sectionPath(locale, section, i.slug)}>
          <h3>{i.title}</h3>
          {(i.summary ?? i.excerpt) && <p className="muted">{i.summary ?? i.excerpt}</p>}
        </Link>
      ))}
    </div>
  );
}

// `service` preselects the service in the quote form (?service=<slug>).
export function ContactBand({ locale, title, service }: { locale: Locale; title?: string; service?: string }) {
  const t = getDictionary(locale);
  const href = `${sectionPath(locale, "contact")}${service ? `?service=${encodeURIComponent(service)}` : ""}`;
  return (
    <section className="section-cta">
      <div className="cta-band" data-reveal>
        <h2>{title ?? t.cta.talk}</h2>
        <Link className="btn btn-accent" href={href}>
          {t.cta.quote} <ArrowIcon />
        </Link>
      </div>
    </section>
  );
}

export type ServiceCardData = { title: string; slug: string; summary?: string; icon: ServiceIcon };

// Numbered service cards with icons (home page and Expertise listing).
export function ServiceGrid({ locale, services, numbered = true }: { locale: Locale; services: ServiceCardData[]; numbered?: boolean }) {
  const t = getDictionary(locale);
  return (
    <ol className="service-grid">
      {services.map((s, i) => (
        <li key={s.slug} data-reveal style={{ "--i": i } as React.CSSProperties}>
          <Link className="service-card" href={sectionPath(locale, "expertise", s.slug)}>
            {numbered && <span className="service-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>}
            <span className="service-icon"><ServiceGlyph name={s.icon} /></span>
            <h3>{s.title}</h3>
            {s.summary && <p>{s.summary}</p>}
            <span className="link-arrow">
              {t.cta.learnMore} <ArrowIcon size={14} />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

// The six service lines from the menu reference, optionally without the current one.
export function referenceServices(locale: Locale, exceptSlug?: string): ServiceCardData[] {
  return serviceLines
    .filter((s) => s[locale].slug !== exceptSlug)
    .map((s) => ({ title: s[locale].title, slug: s[locale].slug, summary: s[locale].summary, icon: s.icon }));
}

export function serviceIconFor(locale: Locale, slug: string): ServiceIcon {
  return serviceLines.find((s) => s[locale].slug === slug)?.icon ?? "code";
}
