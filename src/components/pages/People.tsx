import Image from "next/image";
import Link from "next/link";
import zohoLogo from "@/assets/partners/zoho.svg";
import teamPhoto from "@/assets/team/equipe-trophee.jpg";
import ceoPhoto from "@/assets/team/eric-pauwawe.jpg";
import { sectionPath, type Locale } from "@/i18n/config";
import { homeExtra } from "@/lib/home-content";
import { peopleContent } from "@/lib/people-content";
import { ArrowIcon, UiIcon } from "../Icons";

// "Our team": the old site's group photo and team text, the two values, and the Zoho partnership.
export function TeamSection({ locale, id, link = true }: { locale: Locale; id?: string; link?: boolean }) {
  const c = peopleContent[locale].team;
  const partner = homeExtra[locale].about.partnerLabel;
  return (
    <section id={id} className="section container about-teaser team-section" aria-labelledby="team-title">
      <div className="about-visual team-visual" data-reveal="right">
        <span className="about-square" aria-hidden="true" />
        <Image
          src={teamPhoto}
          alt={c.photoAlt}
          placeholder="blur"
          sizes="(max-width: 899px) 92vw, 680px"
          className="about-photo team-photo"
        />
        <div className="about-badge">
          <strong>{c.badge}</strong>
        </div>
      </div>
      <div className="team-copy" data-reveal="left">
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 id="team-title">{c.title}</h2>
        <p className="about-text">{c.text}</p>
        <ul className="value-list">
          {c.values.map((v) => (
            <li key={v.title}>
              <span className="check-box">
                <UiIcon name="check" size={14} />
              </span>
              <span>
                <strong>{v.title}</strong>
                {v.text}
              </span>
            </li>
          ))}
        </ul>
        <div className="about-footer">
          {link && (
            <Link className="link-underline" href={sectionPath(locale, "about")}>
              {c.link} <ArrowIcon size={14} />
            </Link>
          )}
          <span className="partner-inline">
            <span>{partner}</span>
            <Image src={zohoLogo} alt="Zoho" className="partner-inline-logo" />
          </span>
        </div>
      </div>
    </section>
  );
}

// "Who is Eric Pauwawe?": portrait, short bio, key facts and the company's promise.
export function CeoSection({ locale, id }: { locale: Locale; id?: string }) {
  const c = peopleContent[locale].ceo;
  return (
    <section id={id} className="ceo-section" aria-labelledby="ceo-title">
      <div className="container ceo-grid">
        <div className="ceo-copy" data-reveal="right" style={{ "--i": 1 } as React.CSSProperties}>
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 id="ceo-title">{c.title}</h2>
          <p className="ceo-role">{c.role}</p>
          {c.paragraphs.map((p) => (
            <p key={p} className="ceo-text">
              {p}
            </p>
          ))}
          <dl className="ceo-facts">
            {c.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <figure className="ceo-promise">
            <figcaption>{c.promiseLabel}</figcaption>
            <blockquote>« {c.promise} »</blockquote>
          </figure>
          <Link className="btn btn-primary" href={sectionPath(locale, "contact")}>
            {c.cta} <ArrowIcon />
          </Link>
        </div>
        <div className="ceo-visual" data-reveal="left">
          <span className="ceo-square" aria-hidden="true" />
          <Image src={ceoPhoto} alt={c.photoAlt} placeholder="blur" sizes="(max-width: 899px) 80vw, 420px" className="ceo-photo" />
          <span className="ceo-name">
            <strong>Eric Pauwawe</strong>
            <span>CEO</span>
          </span>
        </div>
      </div>
    </section>
  );
}
