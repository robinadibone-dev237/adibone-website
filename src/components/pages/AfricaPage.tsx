import Link from "next/link";
import { UiIcon } from "@/components/Icons";
import heroImage from "@/assets/hero/africa-earth.jpg";
import ctaImage from "@/assets/hero/home-network.jpg";
import { ContactBand, PageHero, ServiceGrid, heroImageOr, type SanityHeroImage } from "@/components/templates/shared";
import { sectionPath, type Locale } from "@/i18n/config";
import { getPageStrings } from "@/i18n/pages";
import { AFRICA_SHARE_CAPITAL, africaContent } from "@/lib/africa-content";
import type { Entity } from "@/lib/entity";
import { getEntityInfo, telHref, whatsappHref } from "@/lib/entity-info";
import { serviceLines } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { pageQuery } from "@/sanity/queries";

type Page = { title?: string; intro?: string; heroImage?: SanityHeroImage } | null;

// Adibone Technology Services Africa (spec §5): overview, tailored offers, local team, Orange Money, local contact.
// Promoted from the home page France / Africa banner and the entity selector, with no menu entry of its own.
export async function AfricaPage({ locale, entity }: { locale: Locale; entity: Entity }) {
  const c = africaContent[locale];
  const s = getPageStrings(locale);
  const [page, info] = await Promise.all([sanityFetch<Page>(pageQuery, { key: "africa", locale, entity }, null), getEntityInfo("africa")]);
  const payment = [info.currency === "XAF" ? "FCFA" : info.currency, ...(info.paymentMethods ?? [])].filter(Boolean).join(", ");
  // Each tailored offer leads to the matching expertise page.
  const offers = c.offers.map((o) => {
    const line = serviceLines.find((l) => l.icon === o.icon)!;
    return { icon: o.icon, title: o.title, summary: o.summary, slug: line[locale].slug };
  });
  const hasDetails = info.addressLines.length > 0 || info.phones.length > 0 || !!info.email;

  return (
    <>
      <PageHero
        eyebrow={c.eyebrow}
        title={page?.title ?? c.title}
        lead={page?.intro ?? c.lead}
        image={heroImageOr(page?.heroImage, heroImage)}
      />

      <div className="container section africa-overview">
        <div className="prose" data-reveal="left">
          <h2>{c.overviewTitle}</h2>
          {c.overview.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <dl className="africa-facts" data-reveal="right">
          <div>
            <dt>{c.facts.status[0]}</dt>
            <dd>{c.facts.status[1]}</dd>
          </div>
          <div>
            <dt>{c.facts.capital}</dt>
            <dd>{info.shareCapital ?? AFRICA_SHARE_CAPITAL}</dd>
          </div>
          <div>
            <dt>{c.facts.country[0]}</dt>
            <dd>{c.facts.country[1]}</dd>
          </div>
          {payment && (
            <div>
              <dt>{c.facts.payment}</dt>
              <dd>{payment}</dd>
            </div>
          )}
        </dl>
      </div>

      <section className="section-tint" aria-labelledby="africa-offers">
        <div className="container section">
          <div className="section-head" data-reveal>
            <div>
              <h2 id="africa-offers">{c.offersTitle}</h2>
              <p className="muted">{c.offersText}</p>
            </div>
          </div>
          <div className="africa-offers">
            <ServiceGrid locale={locale} services={offers} numbered={false} />
          </div>
        </div>
      </section>

      <div className="container section africa-duo">
        <section className="card" data-reveal>
          <UiIcon name="users" size={28} />
          <h2>{c.teamTitle}</h2>
          <p>{c.teamText}</p>
        </section>
        <section className="card" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          <UiIcon name="wallet" size={28} />
          <h2>{c.paymentTitle}</h2>
          <p>{c.paymentText}</p>
        </section>
        <section
          className="office is-current africa-contact"
          aria-labelledby="africa-contact"
          data-reveal
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <p className="office-entity">{info.legalName}</p>
          <h2 id="africa-contact">{c.contactTitle}</h2>
          {hasDetails ? (
            <dl className="office-details">
              {info.addressLines.length > 0 && (
                <div>
                  <dt className="sr-only">{s.contact.coordinates}</dt>
                  <dd>
                    <address>{[...info.addressLines, c.facts.country[1]].join(", ")}</address>
                  </dd>
                </div>
              )}
              {info.phones.length > 0 && (
                <div>
                  <dt>{s.contact.byPhone}</dt>
                  <dd>
                    {info.phones.map((p) => (
                      <a key={p} href={telHref(p)}>
                        {p}
                      </a>
                    ))}
                  </dd>
                </div>
              )}
              {info.email && (
                <div>
                  <dt>{s.contact.byEmail}</dt>
                  <dd>
                    <a href={`mailto:${info.email}`}>{info.email}</a>
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="muted">
              {c.facts.country[1]} · {s.contact.detailsSoon}
            </p>
          )}
          <p className="africa-contact-actions">
            <Link className="btn btn-primary" href={sectionPath(locale, "contact")}>
              {c.quote}
            </Link>
            {info.whatsapp && (
              <a
                className="btn btn-secondary"
                href={whatsappHref(info.whatsapp, s.whatsapp.text)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.contact.whatsapp}
              </a>
            )}
          </p>
        </section>
      </div>

      <ContactBand locale={locale} title={c.ctaTitle} image={ctaImage} />
    </>
  );
}
