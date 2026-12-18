"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// The middleware rewrites /fr to /france/fr: the server can report the internal path and the browser
// the public one. Compare without the entity, or the first load would count as a page change.
const publicPath = (pathname: string) => pathname.replace(/^\/(france|africa)(?=\/|$)/, "") || "/";

// Brand-blue curtain that lifts at each page change (see .page-curtain in globals.css).
// It is mounted together with the new page, which is already there behind it: it never delays loading.
// Not shown on full page loads (the loading screen plays instead) nor with reduced motion.
export function PageCurtain() {
  const path = publicPath(usePathname());
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState({ path, count: 0 });

  // Updated during render, so the curtain covers the new page from its very first frame.
  if (shown.path !== path) setShown({ path, count: shown.count + 1 });

  useEffect(() => {
    const curtain = ref.current;
    if (!curtain || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Two frames: the new page (and its large photo) is painted behind the curtain first,
    // so that work does not make the lift stutter.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        curtain.classList.add("is-lifting");
        // The hero text rises slightly while the curtain uncovers it.
        document.querySelector("main .page-hero > .container, main .hero-inner")?.animate(
          [
            { opacity: 0, transform: "translateY(18px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 420,
            delay: 120,
            easing: "cubic-bezier(.2, .7, .2, 1)",
            fill: "backwards",
          },
        );
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [shown.count]);

  return shown.count ? <div key={shown.count} ref={ref} className="page-curtain" aria-hidden="true" /> : null;
}
