"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// The middleware rewrites /fr to /france/fr: the server can report the internal path and the browser
// the public one. Compare without the entity, or the first load would count as a page change.
const publicPath = (pathname: string) => pathname.replace(/^\/(france|africa)(?=\/|$)/, "") || "/";

// Brand-blue curtain that lifts at each page change (see .page-curtain in globals.css).
// It is mounted together with the new page, which is already there behind it: it never delays loading.
// Not shown on full page loads (the loading screen plays instead) nor with reduced motion.
export function PageCurtain() {
  const path = publicPath(usePathname());
  const [shown, setShown] = useState({ path, count: 0 });

  // Updated during render, so the curtain covers the new page from its very first frame.
  if (shown.path !== path) setShown({ path, count: shown.count + 1 });

  useEffect(() => {
    if (!shown.count || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The hero text rises slightly while the curtain uncovers it.
    document
      .querySelector("main .page-hero > .container, main .hero-inner")
      ?.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], {
        duration: 420,
        delay: 120,
        easing: "cubic-bezier(.2, .7, .2, 1)",
        fill: "backwards",
      });
  }, [shown.count]);

  return shown.count ? <div key={shown.count} className="page-curtain" aria-hidden="true" /> : null;
}
