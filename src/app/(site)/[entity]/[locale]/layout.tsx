import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { body, heading } from "@/app/fonts";
import { DraftBar } from "@/components/DraftBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Analytics, AudienceNotice } from "@/components/interactive/Analytics";
import { BootFallback } from "@/components/interactive/BootFallback";
import { PageCurtain } from "@/components/interactive/PageCurtain";
import { RevealObserver } from "@/components/interactive/RevealObserver";
import { ScrollUI } from "@/components/interactive/ScrollUI";
import { WhatsAppButton } from "@/components/interactive/WhatsAppButton";
import { JsonLd, organizationLd } from "@/components/StructuredData";
import { isLocale, legalPath, locales, sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { entities, entityOrigin, isEntity } from "@/lib/entity";
import { getEntityInfo, telHref, whatsappHref } from "@/lib/entity-info";
import { ogLocale, withXDefault } from "@/lib/seo";
import "../../../globals.css";
import "../../../preloader.css";

type Params = Promise<{ entity: string; locale: string }>;

const callLabel: Record<Locale, string> = { fr: "Appeler", en: "Call", es: "Llamar" };

// The loading screen plays on every full page load (opening the site, reload). Pages reached through
// the menu never show it: the layout, and so the screen, is not rendered again.
// Attributes set on <html>, driven by the screen's own fade-out animation (not by timers, which
// drift when the page is slow to load): data-preloader-gone when it ends, data-intro-done shortly
// after (menu pages then show their hero at once). The page behind the screen is painted meanwhile.
// Reduced motion: no screen, everything set at once. Safety net: all set after 5 s whatever happens.
// Arriving from the other entity's site (France <-> Africa, a full load on another domain): its picker
// already showed this screen with this logo while the page loaded (data-leaving, RegionPicker), so the
// screen only shows the full logo and lifts at once (data-preloader-quick). The referrer carries the
// other site's origin (Referrer-Policy strict-origin-when-cross-origin, next.config.ts). Only on a
// fresh navigation: a reload or history visit keeps the old referrer and plays the full screen.
// Back button: a page restored from the back-forward cache drops the leaving screen.
const preloaderScript = (otherOrigin: string) =>
  `(function(){var d=document.documentElement,s=function(n){d.setAttribute(n,'')},done=false,fin=function(){if(done)return;done=true;s('data-preloader-gone');setTimeout(function(){s('data-intro-done')},q?1500:900)},q=false;addEventListener('pageshow',function(e){if(e.persisted)d.removeAttribute('data-leaving')});if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){fin();return}var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if((!n||n.type==='navigate')&&document.referrer.indexOf(${JSON.stringify(`${otherOrigin}/`)})===0){q=true;s('data-preloader-quick')}document.addEventListener('animationend',function(e){if(e.animationName==='preloader-out')fin()});setTimeout(fin,5000)})();`;

// Theme before the first paint: the visitor's saved choice (ThemeToggle), else the device setting.
// Runs first in <body>, while the stylesheet is already loaded, so a dark page never flashes white.
const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)})();`;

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
    // Home alternates; "/" picks the visitor's language (middleware), hence x-default. No canonical
    // here: every page would inherit it (the home page sets its own).
    alternates: { languages: withXDefault(Object.fromEntries(locales.map((l) => [l, `/${l}`])), "/") },
    openGraph: { siteName: "Adibone Technology Services", locale: ogLocale(locale, entity), type: "website" },
  };
}

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Params }) {
  const { entity, locale } = await params;
  if (!isEntity(entity) || !isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const s = getPageStrings(locale);
  const info = await getEntityInfo(entity);

  return (
    // data-scroll-behavior: Next turns the smooth scrolling off while it changes pages, so only
    // in-page links (About menu, "On this page") glide to their section.
    <html lang={locale} className={`${heading.variable} ${body.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <BootFallback />
        {/* Loading screen like the old site (logo filling with colour), first page of the visit only.
            The inline script runs before the overlay is parsed, so later pages never flash it. */}
        <script dangerouslySetInnerHTML={{ __html: preloaderScript(entityOrigin(entity === "france" ? "africa" : "france")) }} />
        <div className="preloader" aria-hidden="true">
          <div className={entity === "africa" ? "preloader-logo is-africa" : "preloader-logo"} />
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
        <PageCurtain />
        <JsonLd data={organizationLd(entity, info)} />
        <DraftBar locale={locale} />
      </body>
    </html>
  );
}
