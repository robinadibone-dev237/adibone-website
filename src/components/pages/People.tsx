import Image from "next/image";
import Link from "next/link";
import zohoLogo from "@/assets/partners/zoho.svg";
import teamPhoto from "@/assets/team/equipe-trophee.jpg";
import ceoPhoto from "@/assets/team/eric-pauwawe.jpg";
import { sectionPath, type Locale } from "@/i18n/config";
import { homeExtra } from "@/lib/home-content";
import { peopleContent } from "@/lib/people-content";
import { ArrowIcon, UiIcon } from "../Icons";

const flags = [
  "linear-gradient(90deg, #002395 33.3%, #fff 33.3% 66.6%, #ed2939 66.6%)",
  "linear-gradient(90deg, #007a5e 33.3%, #ce1126 33.3% 66.6%, #fcd116 66.6%)",
];

// "Our team" (Robin's design Q2): the old site's group photo across the full width, a white card
// with the team text overlapping its bottom-left corner, the two values and Zoho beside it.
export function TeamSection({ locale, id, link = true }: { locale: Locale; id?: string; link?: boolean }) {
  const c = peopleContent[locale].team;
  const partner = homeExtra[locale].about.partnerLabel;
  // "France · Cameroun": one flag before each country.
  const countries = c.badge.split("·").map((s) => s.trim());
  return (
    <section id={id} className="team-band" aria-labelledby="team-title">
      <div className="team-band-media">
        <Image src={teamPhoto} alt={c.photoAlt} fill placeholder="blur" sizes="100vw" className="team-band-photo" />
        <span className="team-band-flags">
          {countries.map((name, i) => (
            <span key={name}>
              <span className="team-flag" style={{ background: flags[i] }} aria-hidden="true" />
              {name}
            </span>
          ))}
        </span>
      </div>
      <div className="container team-band-body">
        <div className="team-card" data-reveal>
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 id="team-title">{c.title}</h2>
          <p className="team-text">{c.text}</p>
          {link && (
            <Link className="link-underline" href={sectionPath(locale, "about")}>
              {c.link} <ArrowIcon size={14} />
            </Link>
          )}
        </div>
        <div className="team-aside" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          <ul className="team-values">
            {c.values.map((v) => (
              <li key={v.title}>
                <strong>{v.title}</strong>
                <span>{v.text}</span>
              </li>
            ))}
          </ul>
          <span className="partner-inline">
            <span>{partner}</span>
            <Image src={zohoLogo} alt="Zoho" className="partner-inline-logo" />
          </span>
        </div>
      </div>
    </section>
  );
}

// "Who is Eric Pauwawe?" (Robin's design C5): full-height portrait with his name on it, and his
// information in an accordion (background, mission, role, promise). Native <details> sharing one
// `name`: opening an item closes the others, without JavaScript.
export function CeoSection({ locale, id }: { locale: Locale; id?: string }) {
  const c = peopleContent[locale].ceo;
  const items: { label: string; body: React.ReactNode }[] = [
    { label: c.topics[0], body: <p>{c.paragraphs[0]}</p> },
    { label: c.topics[1], body: <p>{c.paragraphs[1]}</p> },
    {
      label: c.topics[2],
      body: (
        <dl className="ceo-facts">
          {c.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    { label: c.promiseLabel, body: <blockquote className="ceo-promise">« {c.promise} »</blockquote> },
  ];
  return (
    <section id={id} className="ceo-section" aria-labelledby="ceo-title">
      <div className="container ceo-grid">
        <div className="ceo-visual" data-reveal="left">
          <Image src={ceoPhoto} alt={c.photoAlt} placeholder="blur" sizes="(max-width: 899px) 90vw, 440px" className="ceo-photo" />
          <span className="ceo-name">
            <strong>Eric Pauwawe</strong>
            <span>{c.role}</span>
          </span>
        </div>
        <div className="ceo-copy" data-reveal="right" style={{ "--i": 1 } as React.CSSProperties}>
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 id="ceo-title">{c.title}</h2>
          <div className="ceo-list">
            {items.map((it, i) => (
              <details key={it.label} className="ceo-item" name={id ? `ceo-info-${id}` : "ceo-info"} open={i === 0}>
                <summary>
                  <span className="ceo-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {it.label}
                  <span className="faq-toggle">
                    <UiIcon name="plus" size={16} />
                  </span>
                </summary>
                <div className="ceo-body">{it.body}</div>
              </details>
            ))}
          </div>
          <Link className="btn btn-primary" href={sectionPath(locale, "contact")}>
            {c.cta} <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}
