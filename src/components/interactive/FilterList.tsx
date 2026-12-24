"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export type FilterItem = {
  key: string;
  href: string;
  title: string;
  kicker?: string;
  text?: string;
  meta?: string;
  // Card photo, already sized and cropped on the server. Decorative: the title says what the card is.
  image?: { src: string; blur?: string };
  facets: Record<string, string[]>;
};
export type FilterGroup = { id: string; label: string; options: { value: string; label: string }[] };
type Strings = { label: string; all: string; resultOne: string; resultMany: string; reset: string; empty: string };

// Filterable card list (client stories by service, industry and country; articles by category).
// Server-rendered with every item visible, so it works without JavaScript and is fully indexed.
// The selection is kept in the URL (?service=…&country=…) so a filtered view can be shared.
// featureFirst: the first card is shown large, image beside the text (blog "à la une").
export function FilterList({
  items,
  groups,
  strings,
  featureFirst = false,
}: {
  items: FilterItem[];
  groups: FilterGroup[];
  strings: Strings;
  featureFirst?: boolean;
}) {
  const [selected, setSelected] = useState<Record<string, string>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial: Record<string, string> = {};
    for (const g of groups) {
      const v = params.get(g.id);
      if (v && g.options.some((o) => o.value === v)) initial[g.id] = v;
    }
    if (Object.keys(initial).length) setSelected(initial);
  }, [groups]);

  const apply = (next: Record<string, string>) => {
    setSelected(next);
    const params = new URLSearchParams(window.location.search);
    for (const g of groups) {
      if (next[g.id]) params.set(g.id, next[g.id]);
      else params.delete(g.id);
    }
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  };

  const select = (group: string, value: string | null) => {
    const next = { ...selected };
    if (value) next[group] = value;
    else delete next[group];
    apply(next);
  };

  const visible = useMemo(
    () => items.filter((item) => Object.entries(selected).every(([g, v]) => item.facets[g]?.includes(v))),
    [items, selected],
  );
  const active = Object.keys(selected).length > 0;
  const count = (visible.length === 1 ? strings.resultOne : strings.resultMany).replace("{n}", String(visible.length));

  return (
    <div className="filter-list">
      {groups.some((g) => g.options.length > 1) && (
        <div className="filters" role="group" aria-label={strings.label}>
          {groups
            .filter((g) => g.options.length > 1)
            .map((g) => (
              <div key={g.id} className="filter-group" role="group" aria-label={g.label}>
                <span className="filter-label">{g.label}</span>
                <div className="chips">
                  <button type="button" className="chip" aria-pressed={!selected[g.id]} onClick={() => select(g.id, null)}>
                    {strings.all}
                  </button>
                  {g.options.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className="chip"
                      aria-pressed={selected[g.id] === o.value}
                      onClick={() => select(g.id, selected[g.id] === o.value ? null : o.value)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          <div className="filter-summary">
            <span role="status" aria-live="polite">
              {count}
            </span>
            {active && (
              <button type="button" className="btn-link" onClick={() => apply({})}>
                {strings.reset}
              </button>
            )}
          </div>
        </div>
      )}

      {visible.length ? (
        <ul className="post-grid">
          {visible.map((item, i) => {
            const featured = featureFirst && i === 0 && visible.length > 2;
            return (
              <li
                key={item.key}
                className={featured ? "post-item is-featured" : "post-item"}
                style={{ "--i": Math.min(i, 8) } as React.CSSProperties}
              >
                <Link className="post-card" href={item.href}>
                  {item.image && (
                    <span className="post-media">
                      <Image
                        src={item.image.src}
                        alt=""
                        fill
                        sizes={featured ? "(min-width: 900px) 640px, 100vw" : "(min-width: 900px) 400px, 100vw"}
                        placeholder={item.image.blur ? "blur" : "empty"}
                        blurDataURL={item.image.blur}
                      />
                    </span>
                  )}
                  <span className="post-body">
                    {item.kicker && <span className="post-kicker">{item.kicker}</span>}
                    <h3 className="post-title">{item.title}</h3>
                    {item.text && <span className="post-text">{item.text}</span>}
                    {item.meta && <span className="post-meta">{item.meta}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-state">{strings.empty}</p>
      )}
    </div>
  );
}
