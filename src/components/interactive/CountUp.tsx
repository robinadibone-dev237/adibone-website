"use client";

import { useEffect, useRef } from "react";

// Animates a key figure from 0 when it scrolls into view.
// The real value is in the server HTML (never "0+"), so it reads correctly without JS and for SEO.
// Years (e.g. 2019) and non-numeric values are not animated.
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^(\D*)(\d+)(.*)$/);
    if (!el || !match) return;
    const [, prefix, digits, suffix] = match;
    const target = Number(digits);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || target >= 1900 || !("IntersectionObserver" in window)) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1200;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} aria-label={value}>
      {value}
    </span>
  );
}
