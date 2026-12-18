"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Matomo without cookies (note de cadrage §4, CNIL audience-measurement exemption):
// - disableCookies, IP anonymisation set on the Matomo server,
// - no tracking with Do Not Track / Global Privacy Control, or after an opt-out,
// - loaded only if NEXT_PUBLIC_MATOMO_URL and NEXT_PUBLIC_MATOMO_SITE_ID are set.
const MATOMO_URL = process.env.NEXT_PUBLIC_MATOMO_URL?.replace(/\/$/, "");
const MATOMO_SITE_ID = process.env.NEXT_PUBLIC_MATOMO_SITE_ID;
export const analyticsEnabled = Boolean(MATOMO_URL && MATOMO_SITE_ID);

const OPT_OUT_KEY = "adibone-analytics-optout";
const NOTICE_KEY = "adibone-notice-seen";

type Paq = unknown[][];
declare global {
  interface Window {
    _paq?: Paq;
  }
}

function optedOut(): boolean {
  try {
    if (localStorage.getItem(OPT_OUT_KEY) === "1") return true;
  } catch {}
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

export function Analytics() {
  const pathname = usePathname();
  const loaded = useRef(false);

  useEffect(() => {
    if (!analyticsEnabled || optedOut()) return;
    const paq = (window._paq = window._paq ?? []);
    if (!loaded.current) {
      loaded.current = true;
      paq.push(["disableCookies"]);
      paq.push(["enableLinkTracking"]);
      paq.push(["setTrackerUrl", `${MATOMO_URL}/matomo.php`]);
      paq.push(["setSiteId", MATOMO_SITE_ID]);
      const s = document.createElement("script");
      s.async = true;
      s.src = `${MATOMO_URL}/matomo.js`;
      document.head.appendChild(s);
    }
    paq.push(["setCustomUrl", window.location.href]);
    paq.push(["setDocumentTitle", document.title]);
    paq.push(["trackPageView"]);
  }, [pathname]);

  return null;
}

type NoticeStrings = { text: string; more: string; optOut: string; ok: string };

// Information notice, not a consent wall: no consent is needed for cookieless measurement,
// but visitors are told and can object in one click.
export function AudienceNotice({ strings, moreHref }: { strings: NoticeStrings; moreHref: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!analyticsEnabled) return;
    try {
      setShow(localStorage.getItem(NOTICE_KEY) !== "1" && !optedOut());
    } catch {}
  }, []);

  if (!show) return null;
  const close = (optOut: boolean) => {
    try {
      localStorage.setItem(NOTICE_KEY, "1");
      if (optOut) localStorage.setItem(OPT_OUT_KEY, "1");
    } catch {}
    setShow(false);
  };

  return (
    <div className="audience-notice" role="region" aria-label="Cookies">
      <p>
        {strings.text} <Link href={moreHref}>{strings.more}</Link>
      </p>
      <div className="audience-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => close(true)}>
          {strings.optOut}
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => close(false)}>
          {strings.ok}
        </button>
      </div>
    </div>
  );
}

// Opt-out switch on the Cookies page.
export function AnalyticsOptOut({ strings }: { strings: { optOut: string; optedOut: string; optIn: string } }) {
  const [out, setOut] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setOut(localStorage.getItem(OPT_OUT_KEY) === "1");
    } catch {
      setOut(false);
    }
  }, []);

  const toggle = () => {
    const next = !out;
    try {
      if (next) localStorage.setItem(OPT_OUT_KEY, "1");
      else localStorage.removeItem(OPT_OUT_KEY);
      localStorage.setItem(NOTICE_KEY, "1");
    } catch {}
    setOut(next);
  };

  if (out === null) return null;
  return (
    <div className="optout" role="status" aria-live="polite">
      {out && <p>{strings.optedOut}</p>}
      <button type="button" className={`btn ${out ? "btn-primary" : "btn-secondary"}`} onClick={toggle}>
        {out ? strings.optIn : strings.optOut}
      </button>
    </div>
  );
}
