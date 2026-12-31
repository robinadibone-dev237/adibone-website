import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { PostGrid, type PostCardData } from "@/components/PostCard";
import ctaEarth from "@/assets/hero/africa-earth.jpg";
import { serviceHeroes } from "@/assets/hero/services";
import { homeExtra } from "@/lib/home-content";
import { getPageStrings } from "@/i18n/pages";
import { articlePhoto, storyPhoto, type SanityCardImage } from "@/lib/card-images";
import { serviceLines, type ServiceIcon } from "@/lib/navigation";
import { editAttr } from "@/sanity/edit";
import { urlFor } from "@/sanity/image";
import { ArrowIcon, ServiceGlyph } from "../Icons";
import { SplitWords } from "../SplitWords";

// _id and _type: only used to make the card photo clickable in the Studio Aperçu (editAttr).
type DocRef = { _id?: string; _type?: string };

export type StoryCard = DocRef & {
  title: string;
  slug: string;
  clientName?: string;
  anonymised?: boolean;
  anonymousLabel?: string;
  country?: string;
  image?: SanityCardImage;
  services?: { title: string; slug: string }[] | null;
};

export type LinkCard = { title: string; slug: string; summary?: string; excerpt?: string };

// Never shows a client name without written approval: anonymised stories use their label.
export function storyClient(story: StoryCard): string | undefined {
  return story.anonymised ? story.anonymousLabel : story.clientName;
}

// "Photo du haut de page" from Sanity (see heroImage in queries.ts).
export type SanityHeroImage =
  { asset?: { _ref: string } | null; hotspot?: { x: number; y: number } | null; lqip?: string | null } | null | undefined;

// The Sanity photo when the editor set one, otherwise the page's built-in photo (if any).
export function heroImageOr(sanity: SanityHeroImage, builtIn?: StaticImageData): StaticImageData | SanityHeroImage {
  return sanity?.asset ? sanity : builtIn;
}

function HeroPhoto({ image }: { image: StaticImageData | SanityHeroImage }) {
  if (!image) return null;
  if ("src" in image)
    return <Image className="hero-photo" src={image} alt="" fill priority fetchPriority="high" placeholder="blur" sizes="100vw" />;
  if (!image.asset) return null;
  const src = urlFor(image).width(2400).quality(75).url();
  const position = image.hotspot ? `${Math.round(image.hotspot.x * 100)}% ${Math.round(image.hotspot.y * 100)}%` : undefined;
  return (
    <Image
      className="hero-photo"
      src={src}
      alt=""
      fill
      priority
      fetchPriority="high"
      sizes="100vw"
      {...(image.lqip ? { placeholder: "blur" as const, blurDataURL: image.lqip } : {})}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}

// `image`: optional photo background (shown in colour with a dark shade on the text side, white text).
// `edit`: editAttr(doc, "heroImage"), so a click on the photo opens it in the Studio Aperçu.
export function PageHero({
  eyebrow,
  title,
  lead,
  image,
  className,
  edit,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  image?: StaticImageData | SanityHeroImage;
  className?: string;
  edit?: string;
  children?: React.ReactNode;
}) {
  const hasPhoto = !!image && ("src" in image || !!image.asset);
  return (
    <section className={["page-hero section", hasPhoto && "page-hero-photo", className].filter(Boolean).join(" ")} data-sanity={edit}>
      {hasPhoto && <HeroPhoto image={image} />}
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

export function Block({ title, id, className, children }: { title: string; id?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={className ? `block ${className}` : "block"} id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function StoryCards({ locale, stories }: { locale: Locale; stories?: StoryCard[] }) {
  if (!stories?.length) return null;
  return <PostGrid variant="story" items={stories.map((s) => storyCardData(locale, s))} />;
}

// The card of a client story, the same on the list, the home page and the related stories.
export function storyCardData(locale: Locale, s: StoryCard): PostCardData {
  return {
    key: s.slug,
    href: sectionPath(locale, "stories", s.slug),
    title: s.title,
    kicker: [storyClient(s), s.country].filter(Boolean).join(" · "),
    meta: s.services?.map((x) => x.title).join(" · "),
    image: storyPhoto(s.image, locale, s.services?.[0]?.slug),
    edit: editAttr(s, "heroImage"),
  };
}

export type ArticleCard = DocRef & {
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt?: string;
  category?: string;
  author?: { name: string } | null;
  image?: SanityCardImage;
};

// The card of a blog article, the same on the blog and on the home page.
export function articleCardData(locale: Locale, a: ArticleCard): PostCardData {
  const categories = getPageStrings(locale).categories;
  const date = a.publishedAt && new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(a.publishedAt));
  return {
    key: a.slug,
    href: sectionPath(locale, "insights", a.slug),
    title: a.title,
    kicker: a.category && a.category in categories ? categories[a.category as keyof typeof categories] : a.category,
    text: a.excerpt,
    meta: [date, a.author?.name].filter(Boolean).join(" · "),
    image: articlePhoto(a.image, a.category),
    edit: editAttr(a, "mainImage"),
  };
}

export function LinkCards({
  locale,
  section,
  items,
}: {
  locale: Locale;
  section: "expertise" | "industries" | "insights";
  items?: LinkCard[];
}) {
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

// Closing call to action of the inner pages, full width over a photo (same look as the home one,
// Robin's design G1). `service` preselects the service in the quote form (?service=<slug>).
// `image` replaces the Earth photo, for pages whose top already shows it (Africa).
export function ContactBand({
  locale,
  title,
  service,
  image = ctaEarth,
}: {
  locale: Locale;
  title?: string;
  service?: string;
  image?: StaticImageData;
}) {
  const t = getDictionary(locale);
  const href = `${sectionPath(locale, "contact")}${service ? `?service=${encodeURIComponent(service)}` : ""}`;
  return (
    <section className="final-cta" aria-labelledby="contact-band-title">
      <span className="final-media" aria-hidden="true">
        <Image className="final-photo" src={image} alt="" fill placeholder="blur" sizes="100vw" />
      </span>
      <div className="container final-inner" data-reveal="zoom">
        <div>
          <h2 id="contact-band-title">{title ?? t.cta.talk}</h2>
          <p>{homeExtra[locale].final.text}</p>
        </div>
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
            {numbered && (
              <span className="service-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            )}
            <span className="service-icon">
              <ServiceGlyph name={s.icon} />
            </span>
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

// Home page service lines (Robin's design E4): photo tiles of mixed sizes. With exactly six
// services the first is wide and the third tall; any other count falls back to an even grid.
export function ServiceBento({ locale, services }: { locale: Locale; services: ServiceCardData[] }) {
  return (
    <ol className={services.length === 6 ? "service-bento is-six" : "service-bento"}>
      {services.map((s, i) => (
        <li key={s.slug} data-reveal style={{ "--i": i } as React.CSSProperties}>
          <Link className="bento-tile" href={sectionPath(locale, "expertise", s.slug)}>
            <Image
              src={serviceHeroes[s.icon]}
              alt=""
              fill
              placeholder="blur"
              sizes={i === 0 || i === 2 ? "(min-width: 900px) 600px, 100vw" : "(min-width: 900px) 300px, (min-width: 600px) 50vw, 100vw"}
            />
            <span className="bento-num" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3>{s.title}</h3>
            {s.summary && <p>{s.summary}</p>}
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
