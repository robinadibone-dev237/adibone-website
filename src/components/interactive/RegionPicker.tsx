"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { preconnect } from "react-dom";
import {
  isLocale,
  legalFromSlug,
  legalPath,
  localeLabels,
  locales,
  sectionFromSegment,
  sectionPath,
  sections,
  type Locale,
} from "@/i18n/config";
import { entityOrigin, type Entity } from "@/lib/entity";
import { useAlternates, type AlternatePaths } from "./Alternates";

type Labels = { entity: { france: string; africa: string; label: string; discover: string }; language: string };

const languageNames: Record<Locale, string> = { en: "English", fr: "Français", es: "Español" };

// Maps the current URL to the same page in another language: detail pages publish their
// translations (Sanity or menu reference) through SetAlternates; other pages map the section
// segment, and legal sub-pages their own slug. Unknown pages fall back to the home page.
function pathInLocale(pathname: string, target: Locale, alternates: AlternatePaths | null): string {
  if (alternates?.[target]) return alternates[target]!;
  const [, current, sectionSegment, slug] = pathname.split("/");
  if (!isLocale(current) || !sectionSegment) return `/${target}`;
  const section = sectionFromSegment(current, sectionSegment);
  if (!section) return `/${target}`;
  if (section === "legal" && slug) {
    const legal = legalFromSlug(current, slug);
    return legal ? legalPath(target, legal) : sectionPath(target, "legal");
  }
  return `/${target}/${sections[section][target]}`;
}

// Entity + language selector in one control, as on capgemini.com ("France | FR").
// "dropdown" in the desktop header, "inline" inside the mobile drawer.
export function RegionPicker({
  locale,
  entity,
  labels,
  variant = "dropdown",
}: {
  locale: Locale;
  entity: Entity;
  labels: Labels;
  variant?: "dropdown" | "inline";
}) {
  // usePathname() can return the internal rewritten path (/france/fr/...): drop the entity.
  const pathname = (usePathname() ?? `/${locale}`).replace(/^\/(france|africa)(?=\/|$)/, "") || `/${locale}`;
  const alternates = useAlternates();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Leaving for the other entity's site (another domain, full page load): the loading screen comes
  // back at once with the destination's logo and covers the wait; that site then lifts it quickly
  // (layout.tsx, globals.css). Not for new tabs or windows, nor with reduced motion.
  const other: Entity = entity === "france" ? "africa" : "france";
  const prepareOther = () => preconnect(entityOrigin(other));
  const onLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const logo = document.querySelector(".preloader-logo");
    logo?.classList.toggle("is-africa", other === "africa");
    document.documentElement.setAttribute("data-leaving", "");
  };

  // Switching entity keeps the page, except on the Africa subsidiary page: France then opens its home page.
  const entityHref = (e: Entity) => {
    if (e === entity) return `${entityOrigin(e)}${pathname}`;
    const target = pathInLocale(pathname, locale, null);
    return `${entityOrigin(e)}${e === "france" && target === sectionPath(locale, "africa") ? `/${locale}` : target}`;
  };

  const panel = (
    <div className="region-groups">
      <div>
        <p className="region-title">{labels.entity.label}</p>
        <ul>
          {(["france", "africa"] as const).map((e) => (
            <li key={e}>
              <a
                href={entityHref(e)}
                aria-current={e === entity}
                className="region-option"
                onClick={e === entity ? undefined : onLeave}
                onPointerEnter={e === entity ? undefined : prepareOther}
              >
                <span className="dot" aria-hidden="true" />
                {labels.entity[e]}
                {e === "africa" && <span className="badge-sm">AFRICA</span>}
              </a>
            </li>
          ))}
        </ul>
        {/* Spec §5: the Africa subsidiary page is promoted from the entity selector, on the France
            site only (on the Africa site the visitor is already there). */}
        {entity === "france" && (
          <a className="region-more" href={`${entityOrigin("africa")}${sectionPath(locale, "africa")}`} onClick={onLeave}>
            {labels.entity.discover} →
          </a>
        )}
      </div>
      <div>
        <p className="region-title">{labels.language}</p>
        <ul>
          {locales.map((l) => (
            <li key={l}>
              <a href={pathInLocale(pathname, l, alternates)} hrefLang={l} lang={l} aria-current={l === locale} className="region-option">
                <span className={`flag flag-${l}`} aria-hidden="true" />
                <span className="code">{localeLabels[l]}</span>
                {languageNames[l]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  if (variant === "inline") return <div className="region-inline">{panel}</div>;

  return (
    <div className="region" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="region-button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        onPointerEnter={prepareOther}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        {labels.entity[entity]} <span className="sep">|</span> <span className={`flag flag-${locale}`} aria-hidden="true" />{" "}
        {localeLabels[locale]}
      </button>
      <div id={panelId} className="region-panel" hidden={!open}>
        {panel}
      </div>
    </div>
  );
}
