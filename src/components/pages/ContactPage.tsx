import { QuoteForm } from "@/components/forms/QuoteForm";
import { OfficeMap } from "@/components/interactive/OfficeMap";
import heroImage from "@/assets/hero/contact-fiber.jpg";
import { PageHero, heroImageOr, type SanityHeroImage } from "@/components/templates/shared";
import { legalPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { budgetOptions, getPageStrings } from "@/i18n/pages";
import type { Entity } from "@/lib/entity";
import { getEntityInfo, telHref, whatsappHref, type EntityInfo } from "@/lib/entity-info";
import { serviceLines } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { pageQuery } from "@/sanity/queries";

type Page = { title?: string; intro?: string; heroImage?: SanityHeroImage } | null;

// Contact and quote request (spec §5). The visitor's own entity is shown first.
export async function ContactPage({ locale, entity }: { locale: Locale; entity: Entity }) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const [page, france, africa] = await Promise.all([
    sanityFetch<Page>(pageQuery, { key: "contact", locale, entity }, null),
    getEntityInfo("france"),
    getEntityInfo("africa"),
  ]);
  const current = entity === "africa" ? africa : france;
  const countryLabel = (e: Entity) => (e === "africa" ? t.home.africaWhere : t.entity.france);
  const offices: [Entity, EntityInfo][] =
    entity === "africa"
      ? [
          ["africa", africa],
          ["france", france],
        ]
      : [
          ["france", france],
          ["africa", africa],
        ];

  return (
    <>
      <PageHero
        eyebrow={s.contact.eyebrow}
        title={page?.title ?? s.contact.title}
        lead={page?.intro ?? s.contact.lead}
        image={heroImageOr(page?.heroImage, heroImage)}
      />
      <div className="container section contact-layout">
        <section className="form-card" aria-labelledby="quote-title" id="form">
          <h2 id="quote-title" className="form-title">
            {s.contact.formTitle}
          </h2>
          <QuoteForm
            strings={s.form}
            services={serviceLines.map((l) => ({ value: l[locale].slug, label: l[locale].title }))}
            budgets={budgetOptions(current.currency)}
            privacyHref={legalPath(locale, "privacy")}
            defaultCountry={entity === "africa" ? t.home.africaWhere : undefined}
          />
        </section>

        <aside className="contact-aside" aria-label={s.contact.coordinates}>
          {offices.map(([e, info]) => (
            <div key={e} className={`office${e === entity ? " is-current" : ""}`}>
              <p className="office-entity">{t.entity[e]}</p>
              <h2>{info.legalName}</h2>
              {info.addressLines.length || info.phones.length || info.email ? (
                <dl className="office-details">
                  {info.addressLines.length > 0 && (
                    <div>
                      <dt className="sr-only">{s.contact.coordinates}</dt>
                      <dd>
                        <address>{[...info.addressLines, countryLabel(e)].join(", ")}</address>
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
                  {/* Same opening hours in France and in Africa (Robin, 2026-12-29). */}
                  <div>
                    <dt>{s.contact.hours}</dt>
                    <dd>{t.hours}</dd>
                  </div>
                  {info.paymentMethods?.length ? (
                    <div>
                      <dt>{s.contact.payment}</dt>
                      <dd>{info.paymentMethods.join(", ")}</dd>
                    </div>
                  ) : null}
                </dl>
              ) : (
                <p className="muted">
                  {countryLabel(e)} · {s.contact.detailsSoon}
                </p>
              )}
              {info.geo && (
                <OfficeMap
                  geo={info.geo}
                  labels={{
                    title: `${s.contact.map} · ${info.legalName}`,
                    show: s.contact.showMap,
                    notice: s.contact.mapNotice,
                    open: s.contact.openMap,
                  }}
                />
              )}
              {info.whatsapp && (
                <a
                  className="btn btn-secondary btn-sm"
                  href={whatsappHref(info.whatsapp, s.whatsapp.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.contact.whatsapp}
                </a>
              )}
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
