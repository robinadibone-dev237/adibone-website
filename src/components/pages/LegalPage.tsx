import Link from "next/link";
import type { PortableTextBlock } from "@portabletext/react";
import { AnalyticsOptOut } from "@/components/interactive/Analytics";
import { RichText } from "@/components/RichText";
import type { StaticImageData } from "next/image";
import accessibilityImage from "@/assets/hero/legal-accessibility.jpg";
import cookiesImage from "@/assets/hero/legal-cookies.jpg";
import noticeImage from "@/assets/hero/legal-notice.jpg";
import privacyImage from "@/assets/hero/legal-privacy.jpg";
import { PageHero, heroImageOr, type SanityHeroImage } from "@/components/templates/shared";
import { legalPath, type LegalKey, type Locale } from "@/i18n/config";
import { getPageStrings } from "@/i18n/pages";
import type { Entity } from "@/lib/entity";
import { getEntityInfo, telHref, type EntityInfo } from "@/lib/entity-info";
import { fill, host, legalContent, noticeLabels } from "@/lib/legal-content";
import { sanityFetch } from "@/sanity/client";
import { editAttr } from "@/sanity/edit";
import { pageQuery } from "@/sanity/queries";

type Page = { title?: string; intro?: string; body?: PortableTextBlock[]; _updatedAt?: string; heroImage?: SanityHeroImage } | null;
const keys: LegalKey[] = ["notice", "privacy", "cookies", "accessibility"];
// Built-in top photo of each legal page ("Photo du haut de page" in Sanity replaces it).
const legalHeroes: Record<LegalKey, StaticImageData> = {
  notice: noticeImage,
  privacy: privacyImage,
  cookies: cookiesImage,
  accessibility: accessibilityImage,
};

// The four legal pages (note de cadrage §2) share one layout with a side menu.
// Sanity content wins; otherwise the legal notice is generated from Entity settings
// and the other pages use the fallback texts of src/lib/legal-content.ts.
export async function LegalPage({ locale, entity, page: key }: { locale: Locale; entity: Entity; page: LegalKey }) {
  const s = getPageStrings(locale);
  const [doc, info] = await Promise.all([
    sanityFetch<Page>(pageQuery, { key: key === "notice" ? "legal" : key, locale, entity }, null),
    getEntityInfo(entity),
  ]);
  const vars = { legalName: info.legalName, email: info.email ?? "contact@adibone-ts.com" };
  const fallback = key === "notice" ? null : legalContent[key][locale];
  const title = doc?.title ?? (key === "notice" ? noticeLabels[locale].title : fallback!.title);
  const intro = doc?.intro ?? (fallback?.intro ? fill(fallback.intro, vars) : undefined);
  const updated = doc?._updatedAt ? new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(doc._updatedAt)) : null;

  return (
    <>
      <PageHero
        eyebrow={s.legal.eyebrow}
        title={title}
        lead={intro}
        image={heroImageOr(doc?.heroImage, legalHeroes[key])}
        edit={editAttr(doc, "heroImage")}
      />
      <div className="container section legal-layout">
        <nav className="legal-nav" aria-label={s.legal.nav}>
          <ul>
            {keys.map((k) => (
              <li key={k}>
                <Link href={legalPath(locale, k)} aria-current={k === key ? "page" : undefined}>
                  {s.legal.pages[k]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="prose legal-body">
          {doc?.body?.length ? (
            <RichText value={doc.body} />
          ) : key === "notice" ? (
            <Notice locale={locale} info={info} />
          ) : (
            fallback!.sections.map((sec) => (
              <section key={sec.h}>
                <h2>{sec.h}</h2>
                {sec.p.map((p) => (
                  <p key={p}>{fill(p, vars)}</p>
                ))}
              </section>
            ))
          )}
          {key === "cookies" && (
            <AnalyticsOptOut strings={{ optOut: s.notice.optOut, optedOut: s.notice.optedOut, optIn: s.notice.optIn }} />
          )}
          {updated && (
            <p className="muted legal-updated">
              {s.legal.updated} : {updated}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

// Legal notice built from Entity settings: only the values that are filled in are shown.
function Notice({ locale, info }: { locale: Locale; info: EntityInfo }) {
  const l = noticeLabels[locale];
  const rows: [string, React.ReactNode][] = [
    [l.publisher, info.legalName],
    [l.legalForm, info.legalForm],
    [l.capital, info.shareCapital],
    [l.registration, info.registration],
    [l.vat, info.vatNumber],
    [l.address, info.addressLines.length ? [...info.addressLines, info.country].join(", ") : info.country],
    [l.phone, info.phones[0] && <a href={telHref(info.phones[0])}>{info.phones[0]}</a>],
    [l.email, info.email && <a href={`mailto:${info.email}`}>{info.email}</a>],
    [l.director, info.publicationDirector],
  ];
  return (
    <>
      <section>
        <h2>{l.publisher}</h2>
        <dl className="legal-dl">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
      </section>
      <section>
        <h2>{l.host}</h2>
        <p>
          {host.map((line, i) => (
            <span key={line}>
              {line}
              {i < host.length - 1 && <br />}
            </span>
          ))}
        </p>
      </section>
      <section>
        <h2>{l.ip}</h2>
        <p>{l.ipText}</p>
      </section>
    </>
  );
}
