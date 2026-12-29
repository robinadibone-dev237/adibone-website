"use client";

import { useEffect, useId, useState } from "react";
import { mapPoint, mapShapes as M } from "@/lib/map-shapes";

// Home page "one group, two companies" block: a map of Europe and Africa with France and Cameroon
// in colour and a route between the two offices, next to tabs that switch the contact card.
// The map stays still (no zoom, no automatic tour); only the route and the pins move.
// The land is an SVG mask from a cached file (public/maps/world-land.svg) painted with a theme
// colour; it covers a wide area so the map never shows a cut edge, whatever the box's shape.

export type Office = {
  key: "france" | "africa";
  tab: string;
  flag: string; // CSS background of the small flag
  where: string;
  name: string;
  badge?: string;
  text: string;
  rows: { label: string; value: string }[];
  timeZone: string;
  // Office position ("Position sur la carte" in the entity settings): where the pin goes.
  geo: { lat: number; lng: number };
  // Office hours (local, Monday to Friday) when known: shows "open now" or "closed".
  hours?: [number, number];
  href: string;
  cta: string;
};

type Labels = { map: string; localTime: string; open: string; closed: string };

function localNow(timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return { time: `${parts.hour}:${parts.minute}`, hour: Number(parts.hour), weekend: parts.weekday === "Sat" || parts.weekday === "Sun" };
}

export function EntityLocator({ offices, labels, initial }: { offices: Office[]; labels: Labels; initial: Office["key"] }) {
  const [selected, setSelected] = useState<Office["key"]>(initial);
  const [now, setNow] = useState<ReturnType<typeof localNow> | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [still, setStill] = useState(false);
  const uid = useId().replace(/:/g, "");
  const office = offices.find((o) => o.key === selected) ?? offices[0];

  // The clock is only known in the browser (the page is static).
  useEffect(() => {
    const tick = () => setNow(localNow(office.timeZone));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, [office.timeZone]);

  useEffect(() => setStill(matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  const open = now && office.hours ? !now.weekend && now.hour >= office.hours[0] && now.hour < office.hours[1] : null;
  const at = (key: Office["key"]) => {
    const g = offices.find((o) => o.key === key)?.geo ?? { lat: 0, lng: 0 };
    return mapPoint(g.lat, g.lng);
  };
  const [fx, fy] = at("france");
  const [cx, cy] = at("africa");
  const route = `M${fx} ${fy}Q${Math.min(fx, cx) - 170} ${(fy + cy) / 2} ${cx} ${cy}`;

  const country = (key: Office["key"], d: string) => {
    const o = offices.find((x) => x.key === key);
    return (
      <path
        className={`locator-country is-${key}${selected === key ? " is-selected" : ""}`}
        d={d}
        fill={`url(#${uid}-${key})`}
        onClick={() => setSelected(key)}
        onPointerMove={(e) => {
          const box = e.currentTarget.ownerSVGElement?.parentElement?.getBoundingClientRect();
          if (box && o) setTip({ x: e.clientX - box.left, y: e.clientY - box.top, text: `${o.tab} · ${o.name}` });
        }}
        onPointerLeave={() => setTip(null)}
      />
    );
  };

  return (
    <div className="locator">
      <div className="locator-map">
        <svg viewBox={M.view.join(" ")} preserveAspectRatio="xMidYMid meet" role="img" aria-label={labels.map}>
          <defs>
            <mask id={`${uid}-land`} maskUnits="userSpaceOnUse" x="0" y="0" width={M.width} height={M.height}>
              <image href="/maps/world-land.svg" x="0" y="0" width={M.width} height={M.height} />
            </mask>
            <linearGradient id={`${uid}-france`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4a9ee0" />
              <stop offset="1" stopColor="#1c75bc" />
            </linearGradient>
            <linearGradient id={`${uid}-africa`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fdc867" />
              <stop offset="1" stopColor="#e48a1d" />
            </linearGradient>
          </defs>
          <rect className="locator-land" x="0" y="0" width={M.width} height={M.height} mask={`url(#${uid}-land)`} />
          {country("france", M.france)}
          {country("africa", M.cameroon)}
          <path id={`${uid}-route`} className="locator-route" d={route} />
          {!still && (
            <circle className="locator-runner" r="5">
              <animateMotion dur="4s" repeatCount="indefinite">
                <mpath href={`#${uid}-route`} />
              </animateMotion>
            </circle>
          )}
          {(
            [
              ["france", fx, fy],
              ["africa", cx, cy],
            ] as const
          ).map(([key, x, y]) => (
            <g key={key} className={`locator-pin is-${key}${selected === key ? " is-selected" : ""}`}>
              <circle className="locator-ring" cx={x} cy={y} r="7" />
              <circle className="locator-dot" cx={x} cy={y} r="7" />
            </g>
          ))}
        </svg>
        {tip && (
          <span className="locator-tip" style={{ left: tip.x, top: tip.y }}>
            {tip.text}
          </span>
        )}
      </div>

      <div className="locator-side">
        <div className="locator-tabs" role="tablist" aria-label={labels.map}>
          {offices.map((o) => (
            <button
              key={o.key}
              type="button"
              role="tab"
              id={`${uid}-tab-${o.key}`}
              aria-controls={`${uid}-panel`}
              aria-selected={selected === o.key}
              tabIndex={selected === o.key ? 0 : -1}
              className="locator-tab"
              onClick={() => setSelected(o.key)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                const next = offices[(offices.indexOf(o) + 1) % offices.length];
                setSelected(next.key);
                document.getElementById(`${uid}-tab-${next.key}`)?.focus();
              }}
            >
              <span className="locator-flag" style={{ background: o.flag }} aria-hidden="true" />
              {o.tab}
            </button>
          ))}
        </div>
        <div key={office.key} className="locator-panel" id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${office.key}`}>
          <span className="locator-where">{office.where}</span>
          <h3>
            {office.name} {office.badge && <span className="locator-badge">{office.badge}</span>}
          </h3>
          <p>{office.text}</p>
          <div className="locator-clock">
            <span className="locator-time" aria-label={`${labels.localTime} ${now?.time ?? ""}`}>
              {now?.time ?? "--:--"}
            </span>
            <span className="locator-clock-label">{labels.localTime}</span>
            {open !== null && <span className={`locator-status${open ? " is-open" : ""}`}>{open ? labels.open : labels.closed}</span>}
          </div>
          {office.rows.length > 0 && (
            <dl className="locator-rows">
              {office.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <a className="btn btn-primary locator-cta" href={office.href}>
            {office.cta}
          </a>
        </div>
      </div>
    </div>
  );
}
