import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { ScrollDots } from "@/components/interactive/ScrollDots";
import heroImage from "@/assets/hero/africa-city.jpg";
import contactPhoto from "@/assets/hero/africa-contact.jpg";
import paymentPhoto from "@/assets/hero/africa-payment.jpg";
import subsidiaryPhoto from "@/assets/hero/africa-subsidiary.jpg";
import teamPhoto from "@/assets/hero/africa-team.jpg";
import ctaImage from "@/assets/hero/home-network.jpg";
import { serviceHeroes } from "@/assets/hero/services";
import { ContactBand, PageHero, heroImageOr, type SanityHeroImage } from "@/components/templates/shared";
import { sectionPath, type Locale } from "@/i18n/config";
import { getPageStrings } from "@/i18n/pages";
import { AFRICA_SHARE_CAPITAL, africaContent } from "@/lib/africa-content";
import type { Entity } from "@/lib/entity";
import { getEntityInfo, telHref, whatsappHref } from "@/lib/entity-info";
import { serviceLines } from "@/lib/navigation";
import { sanityFetch } from "@/sanity/client";
import { editAttr } from "@/sanity/edit";
import { pageQuery } from "@/sanity/queries";

type Page = { title?: string; intro?: string; heroImage?: SanityHeroImage } | null;

// One numbered chapter: number, text, photo (the photo zooms in slightly on hover).
function Chapter({
  n,
  id,
  title,
  photo,
  children,
}: {
  n: number;
  id: string;
  title: string;
  photo: StaticImageData;
  children: React.ReactNode;
}) {
  return (
    <section className="africa-chapter" aria-labelledby={id} data-reveal>
      <span className="africa-chapter-num" aria-hidden="true">
        {String(n).padStart(2, "0")}
      </span>
      <div className="africa-chapter-text">
        <h2 id={id}>{title}</h2>
        {children}
      </div>
      <div className="africa-chapter-photo">
        <Image src={photo} alt="" fill placeholder="blur" sizes="(max-width: 899px) 100vw, 420px" />
      </div>
    </section>
  );
}

// Adibone Technology Services Africa (spec §5): photo top with a key facts bar, tailored offers as photo
// tiles (a swipe carousel on phones), then the subsidiary, the local team, payment and the local contact
// as numbered chapters. Promoted from the home page France / Africa banner and the entity selector.
export async function AfricaPage({ locale, entity }: { locale: Locale; entity: Entity }) {
  const c = africaContent[locale];
  const s = getPageStrings(locale);
  const [page, info] = await Promise.all([sanityFetch<Page>(pageQuery, { key: "africa", locale, entity }, null), getEntityInfo("africa")]);
  const payment = [info.currency === "XAF" ? "FCFA" : info.currency, ...(info.paymentMethods ?? [])].filter(Boolean).join(", ");
  // Each tailored offer leads to the matching expertise page.
  const offers = c.offers.map((o) => {
    const line = serviceLines.find((l) => l.icon === o.icon)!;
    return { ...o, href: sectionPath(locale, "expertise", line[locale].slug) };
  });
  const office = info.addressLines.length > 0 ? [...info.addressLines, c.facts.country[1]].join(", ") : c.facts.country[1];
  const hasDetails = info.addressLines.length > 0 || info.phones.length > 0 || !!info.email;

  return (
    <>
      <PageHero
        className="africa-hero"
        eyebrow={c.eyebrow}
        title={page?.title ?? c.title}
        lead={page?.intro ?? c.lead}
        image={heroImageOr(page?.heroImage, heroImage)}
        edit={editAttr(page, "heroImage")}
      />

      <div className="container africa-facts-wrap">
        <dl className="africa-facts">
          <div>
            <dt>{c.facts.status[0]}</dt>
            <dd>{c.facts.status[1]}</dd>
          </div>
          <div>
            <dt>{c.facts.capital}</dt>
            <dd>{info.shareCapital ?? AFRICA_SHARE_CAPITAL}</dd>
          </div>
          <div>
            <dt>{info.addressLines.length > 0 ? c.facts.office : c.facts.country[0]}</dt>
            <dd>{office}</dd>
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
          <ul className="africa-tiles" data-reveal>
            {offers.map((o) => (
              <li key={o.icon}>
                <Link className="africa-tile" href={o.href}>
                  <Image
                    src={serviceHeroes[o.icon]}
                    alt=""
                    fill
                    placeholder="blur"
                    sizes="(max-width: 599px) 84vw, (max-width: 999px) 50vw, 25vw"
                  />
                  <span className="africa-tile-body">
                    <span className="africa-tile-title">{o.title}</span>
                    <span className="africa-tile-text">{o.summary}</span>
                    <ArrowIcon size={18} direction="right" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ScrollDots count={offers.length} />
        </div>
      </section>

      <div className="container section africa-chapters">
        <Chapter n={1} id="africa-subsidiary" title={c.overviewTitle} photo={subsidiaryPhoto}>
          {c.overview.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Chapter>
        <Chapter n={2} id="africa-team" title={c.teamTitle} photo={teamPhoto}>
          <p>{c.teamText}</p>
        </Chapter>
        <Chapter n={3} id="africa-payment" title={c.paymentTitle} photo={paymentPhoto}>
          <p>{c.paymentText}</p>
        </Chapter>
        <Chapter n={4} id="africa-contact" title={c.contactTitle} photo={contactPhoto}>
          <p className="office-entity">{info.legalName}</p>
          {hasDetails ? (
            <dl className="office-details">
              {info.addressLines.length > 0 && (
                <div>
                  <dt className="sr-only">{s.contact.coordinates}</dt>
                  <dd>
                    <address>{office}</address>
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
        </Chapter>
      </div>

      <ContactBand locale={locale} title={c.ctaTitle} image={ctaImage} />
    </>
  );
}
