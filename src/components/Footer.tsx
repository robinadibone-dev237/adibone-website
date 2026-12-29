import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { legalPath, sectionPath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { entityOrigin, type Entity } from "@/lib/entity";
import { getEntityInfo, telHref, type EntityInfo } from "@/lib/entity-info";
import { homeExtra } from "@/lib/home-content";
import { buildMenu } from "@/lib/navigation";
import { SocialIcon, UiIcon } from "./Icons";

// LinkedIn only: the company's one social account shown on the site.
const socials = [{ name: "linkedin" as const, label: "LinkedIn", href: "https://www.linkedin.com/company/adibone-technology-services/" }];

// Dense footer with both entities (spec §4); details come from Entity settings.
export async function Footer({ locale, entity }: { locale: Locale; entity: Entity }) {
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const menu = buildMenu(locale, entity);
  const year = new Date().getFullYear();
  const [france, africa] = await Promise.all([getEntityInfo("france"), getEntityInfo("africa")]);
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
    <footer className="site-footer">
      <div className="container footer-top">
        <p className="tagline">
          Think <span>digitally</span>
        </p>
        {/* Hidden on desktop (globals.css), kept on phones and tablets. */}
        <Link href={sectionPath(locale, "contact")} className="btn btn-accent footer-quote">
          {t.cta.quote}
        </Link>
      </div>
      <div className="container cols">
        {offices.map(([e, info]) => (
          <div key={e}>
            <h2 className="footer-title">{info.legalName}</h2>
            <address>
              <ul className="contact-list">
                <li>
                  <UiIcon name="pin" />
                  <span>
                    {info.addressLines.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                    {e === "africa" ? t.home.africaWhere : t.entity.france}
                  </span>
                </li>
                {info.phones.length > 0 && (
                  <li>
                    <UiIcon name="phone" />
                    <span>
                      {info.phones.map((p, i) => (
                        <span key={p}>
                          {i > 0 && <br />}
                          <a href={telHref(p)}>{p}</a>
                        </span>
                      ))}
                    </span>
                  </li>
                )}
                {info.email && (
                  <li>
                    <UiIcon name="mail" />
                    <a href={`mailto:${info.email}`}>{info.email}</a>
                  </li>
                )}
              </ul>
            </address>
            {/* Same opening hours in France and in Africa. */}
            <p className="muted-light">{t.hours}</p>
            {/* France site only: promotes the Africa subsidiary page, as in the region picker. */}
            {e === "africa" && entity === "france" && (
              <a className="footer-more" href={`${entityOrigin("africa")}${sectionPath(locale, "africa")}`}>
                {t.entity.discover}&nbsp;→
              </a>
            )}
          </div>
        ))}
        {menu.slice(0, 2).map((entry) => (
          <nav key={entry.id} aria-label={entry.label}>
            <h2 className="footer-title">{entry.label}</h2>
            <ul className="footer-links">
              {entry.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="footer-title">{t.follow}</h2>
          <ul className="socials">
            {socials.map((so) => (
              <li key={so.name}>
                <a href={so.href} target="_blank" rel="noopener noreferrer" aria-label={so.label}>
                  <SocialIcon name={so.name} />
                </a>
              </li>
            ))}
          </ul>
          <ul className="footer-links">
            {menu.slice(2).map((entry) => (
              <li key={entry.id}>
                <Link href={entry.href}>{entry.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <span className="footer-watermark" aria-hidden="true">
        {homeExtra[locale].footerWatermark}
      </span>
      <div className="container footer-bottom">
        <span>© {year} Adibone Technology Services</span>
        <nav className="footer-legal" aria-label={s.legal.pages.notice}>
          <Link href={legalPath(locale, "notice")}>{s.legal.pages.notice}</Link>
          <Link href={legalPath(locale, "privacy")}>{s.legal.pages.privacy}</Link>
          <Link href={legalPath(locale, "cookies")}>{s.notice.settings}</Link>
          <Link href={legalPath(locale, "accessibility")}>{s.legal.pages.accessibility}</Link>
          <Link href={sectionPath(locale, "contact")}>{t.nav.contact}</Link>
        </nav>
      </div>
    </footer>
  );
}
