import Image from "next/image";
import zohoLogo from "@/assets/partners/zoho.svg";
import ceoPhoto from "@/assets/team/eric-pauwawe.jpg";
import type { PortableTextBlock } from "@portabletext/react";
import { RichText } from "@/components/RichText";
import heroImage from "@/assets/hero/about-circuitry.jpg";
import { ContactBand, PageHero, heroImageOr, type SanityHeroImage } from "@/components/templates/shared";
import { peopleContent } from "@/lib/people-content";
import { CeoSection, TeamSection } from "./People";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { aboutContent, leaders } from "@/lib/about-content";
import type { Entity } from "@/lib/entity";
import { sanityFetch } from "@/sanity/client";
import { editAttr } from "@/sanity/edit";
import { urlFor } from "@/sanity/image";
import { keyFiguresQuery, pageQuery } from "@/sanity/queries";

type Img = { asset?: { _ref: string } } | null | undefined;
type About = {
  title?: string;
  intro?: string;
  history?: PortableTextBlock[];
  heroImage?: SanityHeroImage;
  leaders?: { name: string; role?: string; bio?: string; photo?: Img; linkedin?: string }[];
  partners?: { name: string; description?: string; logo?: Img; url?: string }[];
} | null;

// Portrait from the old site (wp-content/uploads/2022/08/IMG_0020_1-2.jpg), resized to 900 px.
const fallbackLeaders = leaders.map((l) => ({ ...l, localPhoto: ceoPhoto }));

export async function AboutPage({ locale, entity }: { locale: Locale; entity: Entity }) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const [page, sanityFigures] = await Promise.all([
    sanityFetch<About>(pageQuery, { key: "about", locale, entity }, null),
    sanityFetch<{ value: string; label: string }[] | null>(keyFiguresQuery, { locale, entity }, null),
  ]);
  // "Chiffres clés" of the home page document, or the built-in figures while it is empty.
  const figures = sanityFigures?.length ? sanityFigures : t.home.figures;
  const people = page?.leaders?.length ? page.leaders : fallbackLeaders;
  const others = people.filter((l) => !/pauwawe/i.test(l.name));
  const partners = page?.partners?.length ? page.partners : aboutContent[locale].partners;

  return (
    <>
      <PageHero
        eyebrow={s.about.eyebrow}
        title={page?.title ?? s.about.title}
        lead={page?.intro ?? s.about.lead}
        image={heroImageOr(page?.heroImage, heroImage)}
        edit={editAttr(page, "heroImage")}
      />

      <nav className="container anchor-nav" aria-label={s.about.eyebrow}>
        <a href="#history">{s.about.history}</a>
        <a href="#leadership">{s.about.leadership}</a>
        <a href="#team">{peopleContent[locale].team.eyebrow}</a>
        <a href="#partners">{s.about.partners}</a>
      </nav>

      <div className="container">
        <section id="history" className="block about-history" aria-labelledby="h-history">
          <h2 id="h-history">{s.about.history}</h2>
          <div className="about-history-grid">
            <div className="prose">
              {page?.history?.length ? <RichText value={page.history} /> : aboutContent[locale].history.map((p) => <p key={p}>{p}</p>)}
            </div>
            <dl className="facts" aria-label={t.home.figuresEyebrow}>
              {figures.map((f, i) => (
                <div key={f.label} data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>

      {/* Who is Eric Pauwawe? then the team (old site's photo and text) */}
      <CeoSection locale={locale} id="leadership" />
      <TeamSection locale={locale} id="team" link={false} />

      <div className="container">
        {/* Other leaders entered in Sanity, if any (the CEO already has his own section above). */}
        {others.length > 0 && (
          <section className="block" aria-labelledby="h-leadership">
            <h2 id="h-leadership">{s.about.leadership}</h2>
            <ul className="people">
              {others.map((l, i) => (
                <li key={l.name} className="person" data-reveal style={{ "--i": i } as React.CSSProperties}>
                  {"photo" in l && l.photo?.asset ? (
                    <Image src={urlFor(l.photo).width(240).height(240).url()} alt="" width={120} height={120} className="person-photo" />
                  ) : "localPhoto" in l ? (
                    <Image src={l.localPhoto} alt="" sizes="120px" placeholder="blur" className="person-photo" />
                  ) : (
                    <span className="person-initials" aria-hidden="true">
                      {l.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                  )}
                  <div>
                    <h3>{l.name}</h3>
                    {l.role && <p className="person-role">{l.role}</p>}
                    {"bio" in l && l.bio && <p className="muted">{l.bio}</p>}
                    {"linkedin" in l && l.linkedin && (
                      <a href={l.linkedin} target="_blank" rel="noopener noreferrer">
                        LinkedIn
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="partners" className="block" aria-labelledby="h-partners">
          <h2 id="h-partners">{s.about.partners}</h2>
          <ul className="grid partners">
            {partners.map((p) => (
              <li key={p.name}>
                <a className="card partner" href={p.url} target="_blank" rel="noopener noreferrer">
                  {"logo" in p && p.logo?.asset ? (
                    <Image
                      src={urlFor(p.logo).height(80).url()}
                      alt={p.name}
                      width={160}
                      height={40}
                      style={{ objectFit: "contain", width: "auto", height: 40 }}
                    />
                  ) : /zoho/i.test(p.name) ? (
                    // Official Zoho logo (zoho.com/branding) until a logo is uploaded in Sanity.
                    <Image src={zohoLogo} alt="Zoho" className="partner-logo" />
                  ) : (
                    <span className="partner-name">{p.name}</span>
                  )}
                  {p.description && <p className="muted">{p.description}</p>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ContactBand locale={locale} />
    </>
  );
}
