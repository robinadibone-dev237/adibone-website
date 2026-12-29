"use client";

import { useEffect, useMemo, useState } from "react";
import { PostGrid, type PostCardData } from "@/components/PostCard";

export type FilterItem = PostCardData & { facets: Record<string, string[]> };
export type FilterGroup = { id: string; label: string; options: { value: string; label: string }[] };
type Strings = { label: string; all: string; resultOne: string; resultMany: string; reset: string; empty: string };

// Filterable card list (client stories by service, industry and country; articles by category).
// Server-rendered with every item visible, so it works without JavaScript and is fully indexed.
// The selection is kept in the URL (?service=…&country=…) so a filtered view can be shared.
// One filter (blog): tabs. Several filters (client stories): one drop-down list each.
export function FilterList({
  items,
  groups,
  strings,
  featureFirst = false,
  variant = "article",
  tiles = false,
}: {
  items: FilterItem[];
  groups: FilterGroup[];
  strings: Strings;
  featureFirst?: boolean;
  variant?: "article" | "story";
  tiles?: boolean;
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
  const shown = groups.filter((g) => g.options.length > 1);

  const summary = (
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
  );

  return (
    <div className="filter-list">
      {shown.length === 1 && (
        <div className="filter-bar">
          <div className="filter-tabs" role="group" aria-label={shown[0].label}>
            {[{ value: "", label: strings.all }, ...shown[0].options].map((o) => (
              <button
                key={o.value || "all"}
                type="button"
                className="filter-tab"
                aria-pressed={(selected[shown[0].id] ?? "") === o.value}
                onClick={() => select(shown[0].id, o.value || null)}
              >
                {o.label}
              </button>
            ))}
          </div>
          {summary}
        </div>
      )}

      {shown.length > 1 && (
        <div className="filter-bar" role="group" aria-label={strings.label}>
          <div className="filter-selects">
            {shown.map((g) => (
              <label key={g.id} className={selected[g.id] ? "filter-select is-set" : "filter-select"}>
                <span className="filter-select-label">{g.label}</span>
                <select value={selected[g.id] ?? ""} onChange={(e) => select(g.id, e.target.value || null)}>
                  <option value="">{strings.all}</option>
                  {g.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {summary}
        </div>
      )}

      {visible.length ? (
        // The key restarts the entrance animation each time the filter changes.
        <PostGrid key={JSON.stringify(selected)} items={visible} featureFirst={featureFirst && !active} variant={variant} tiles={tiles} />
      ) : (
        <p className="empty-state">{strings.empty}</p>
      )}
    </div>
  );
}
