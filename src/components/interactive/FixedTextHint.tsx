"use client";

import { useEffect, useRef } from "react";

// Studio "Aperçu" only (mounted by DraftBar). Texts that come from Sanity carry invisible stega
// markers and open their field on click. The others are written in the code (menus, buttons,
// built-in texts): on hover they show a small label, so the editor knows the Studio cannot change them.
const STEGA = /[\u200b\u200c\u200d\ufeff]/;
const TEXT = "h1,h2,h3,h4,h5,h6,p,li,a,button,label,dt,dd,th,td,blockquote,figcaption,summary,span";
const LABEL = "Texte fixe : à demander au développeur";

function fixedText(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest(TEXT);
  if (!el || el.closest("[data-sanity], .draft-bar, time")) return null;
  const text = el.textContent ?? "";
  // No text (icon), or a Sanity text somewhere inside: nothing to say.
  if (!text.trim() || STEGA.test(text)) return null;
  return el;
}

export function FixedTextHint() {
  const tip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      const node = tip.current;
      if (!node) return;
      if (!fixedText(e.target)) {
        node.hidden = true;
        return;
      }
      node.hidden = false;
      // Next to the pointer, kept inside the window.
      const x = Math.min(e.clientX + 14, window.innerWidth - node.offsetWidth - 8);
      const y = e.clientY + 18 + node.offsetHeight > window.innerHeight ? e.clientY - node.offsetHeight - 10 : e.clientY + 18;
      node.style.transform = `translate(${Math.max(8, x)}px, ${y}px)`;
    };
    const hide = () => {
      if (tip.current) tip.current.hidden = true;
    };
    document.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", hide);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", hide);
      window.removeEventListener("scroll", hide);
    };
  }, []);

  return (
    <div
      ref={tip}
      hidden
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 2147483647,
        pointerEvents: "none",
        padding: "4px 8px",
        borderRadius: 6,
        background: "#1a1a1a",
        color: "#fff",
        font: "600 12px/1.4 system-ui, sans-serif",
        whiteSpace: "nowrap",
        boxShadow: "0 2px 8px rgb(0 0 0 / 0.3)",
      }}
    >
      {LABEL}
    </div>
  );
}
