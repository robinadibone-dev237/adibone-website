"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Fades elements marked [data-reveal] in as they enter the viewport.
// Progressive enhancement: content is visible by default; it is only hidden once this
// script has run (html.reveal-ready), so crawlers, no-JS visitors and slow phones see everything.
// Users who ask for reduced motion get no animation (see globals.css).
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const targets = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)")];
    // Elements already on screen at load are shown at once, without waiting for an animation.
    // All positions are read first, then classes are written: alternating the two forced
    // a full layout per element.
    const fold = window.innerHeight;
    const above = targets.map((el) => el.getBoundingClientRect().top < fold);
    targets.forEach((el, i) => {
      if (above[i]) el.classList.add("is-visible");
      else observer.observe(el);
    });
    root.classList.add("reveal-ready");

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
