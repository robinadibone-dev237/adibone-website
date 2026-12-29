"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; title: string };

// "On this page" links of a detail page (Robin's design D1). The section being read is marked
// (orange bar, blue text) as the visitor scrolls. Plain anchor links, so it works without JS too.
export function TocNav({ label, items }: { label: string; items: TocItem[] }) {
  const [current, setCurrent] = useState(items[0]?.id);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    // A section counts as read once its top passes the upper third of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setCurrent(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="toc" aria-label={label}>
      <p className="toc-label">{label}</p>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={i.id === current ? "location" : undefined} onClick={() => setCurrent(i.id)}>
              {i.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
