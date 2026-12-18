"use client";

import { useState } from "react";

type Labels = { title: string; show: string; notice: string; open: string };

// Office map (spec §5 Contact), loaded on request only: the OpenStreetMap embed weighs about
// 300 KB of script and sends the visitor's IP address to OpenStreetMap. Until the visitor asks
// for it, a light placeholder and a plain link are shown (fast page, nothing sent to a third party).
export function OfficeMap({ geo, labels }: { geo: { lat: number; lng: number }; labels: Labels }) {
  const [shown, setShown] = useState(false);
  const d = 0.004;
  const bbox = [geo.lng - d, geo.lat - d / 2, geo.lng + d, geo.lat + d / 2].map((n) => n.toFixed(5)).join(",");
  const openHref = `https://www.openstreetmap.org/?mlat=${geo.lat}&mlon=${geo.lng}#map=17/${geo.lat}/${geo.lng}`;

  return (
    <figure className="office-map">
      {shown ? (
        <iframe
          title={labels.title}
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${geo.lat},${geo.lng}`}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="office-map-placeholder">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShown(true)}>
            {labels.show}
          </button>
          <p>{labels.notice}</p>
        </div>
      )}
      <figcaption>
        <a href={openHref} target="_blank" rel="noopener noreferrer">
          {labels.open} ↗
        </a>
      </figcaption>
    </figure>
  );
}
