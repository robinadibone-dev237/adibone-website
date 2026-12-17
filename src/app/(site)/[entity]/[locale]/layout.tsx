import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import logo from "@/assets/brand/logo-adibone.png";
import { body, heading } from "@/app/fonts";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Analytics, AudienceNotice } from "@/components/interactive/Analytics";
import { PointerGlow } from "@/components/interactive/PointerGlow";
import { RevealObserver } from "@/components/interactive/RevealObserver";
import { ScrollUI } from "@/components/interactive/ScrollUI";
import { WhatsAppButton } from "@/components/interactive/WhatsAppButton";
import { JsonLd, organizationLd } from "@/components/StructuredData";
import { isLocale, legalPath, locales, sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { entities, entityOrigin, isEntity } from "@/lib/entity";
import { getEntityInfo, telHref, whatsappHref } from "@/lib/entity-info";
import "../../../globals.css";

type Params = Promise<{ entity: string; locale: string }>;

const callLabel: Record<Locale, string> = { fr: "Appeler", en: "Call", es: "Llamar" };

// Marks the visit so the loading screen only shows on its first page (sessionStorage may be blocked: ignore).
// On that first page, html[data-preloaded] is also set once the screen has faded out, so pages
// reached afterwards through the menu (no full reload) don't wait for a loading screen that is gone.
// html[data-intro-done] (set ~1 s after the hero has played) turns the hero text entrance off, so pages
// reached through the menu show their hero content at once instead of fading it in again.
const PRELOADER_SCRIPT =
  "(function(){var d=document.documentElement,done=function(){d.setAttribute('data-preloaded','')},intro=function(ms){setTimeout(function(){d.setAttribute('data-intro-done','')},ms)};try{if(sessionStorage.getItem('adibone-loaded')){done();intro(1000);return}sessionStorage.setItem('adibone-loaded','1')}catch(e){}setTimeout(done,1800);intro(2600)})();";

// Every entity x language combination is pre-rendered (static + ISR).
export function generateStaticParams() {
  return entities.flatMap((entity) => locales.map((locale) => ({ entity, locale })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { entity, locale } = await params;
  if (!isEntity(entity) || !isLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(entityOrigin(entity)),
    title: { default: "Adibone Technology Services · Think digitally", template: "%s · Adibone" },
    description: t.home.text,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])) },
    openGraph: { siteName: "Adibone Technology Services", locale, type: "website" },
  };
}

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Params }) {
  const { entity, locale } = await params;
  if (!isEntity(entity) || !isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const info = await getEntityInfo(entity);

  return (
    <html lang={locale} className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        {/* Loading screen like the old site (logo filling with colour), first page of the visit only.
            The inline script runs before the overlay is parsed, so later pages never flash it. */}
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_SCRIPT }} />
        <div className="preloader" aria-hidden="true">
          <div className="preloader-logo">
            <Image src={logo} alt="" priority sizes="220px" className="pl-base" />
            <Image src={logo} alt="" priority sizes="220px" className="pl-fill" />
          </div>
          <span className="preloader-pct" />
          <span className="preloader-bar" />
        </div>
        <a className="skip-link" href="#main">
          {t.skip}
        </a>
        <Header locale={locale} entity={entity} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer locale={locale} entity={entity} />
        <ScrollUI
          backToTopLabel={t.backToTop}
          quick={{
            quoteHref: sectionPath(locale, "contact"),
            quoteLabel: t.cta.quote,
            second: info.phones[0]
              ? { href: telHref(info.phones[0]), label: callLabel[locale] }
              : info.whatsapp
                ? { href: whatsappHref(info.whatsapp, s.whatsapp.text), label: "WhatsApp", external: true }
                : undefined,
          }}
        />
        {entity === "africa" && info.whatsapp && <WhatsAppButton number={info.whatsapp} label={s.whatsapp.label} text={s.whatsapp.text} />}
        <AudienceNotice strings={s.notice} moreHref={legalPath(locale, "cookies")} />
        <Analytics />
        <RevealObserver />
        <PointerGlow />
        <JsonLd data={organizationLd(entity, info)} />
      </body>
    </html>
  );
}
