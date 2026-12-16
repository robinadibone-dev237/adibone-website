"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowIcon } from "../Icons";

// One throttled scroll listener drives three things:
// - html[data-scrolled] (header shadow and compact height),
// - the reading progress bar under the header,
// - the back-to-top button with its progress ring.
export function ScrollUI({ backToTopLabel }: { backToTopLabel: string }) {
  const barRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, y / max) : 0;
      document.documentElement.toggleAttribute("data-scrolled", y > 8);
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING * (1 - progress));
      setShowTop(y > window.innerHeight * 0.8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <div ref={barRef} className="scroll-progress-bar" />
      </div>
      <button type="button" className={`back-to-top${showTop ? " is-visible" : ""}`} onClick={toTop} aria-label={backToTopLabel} tabIndex={showTop ? 0 : -1}>
        <svg className="ring" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r={R} className="ring-track" />
          <circle ref={ringRef} cx="26" cy="26" r={R} className="ring-value" strokeDasharray={RING} strokeDashoffset={RING} />
        </svg>
        <ArrowIcon direction="up" size={18} />
      </button>
    </>
  );
}

const R = 23;
const RING = 2 * Math.PI * R;
