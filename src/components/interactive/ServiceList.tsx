"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowIcon } from "../Icons";

export type ServiceListItem = { title: string; slug: string; href: string; summary?: string; photo: StaticImageData };

// Expertise listing (Robin's design L1): an editorial list of the service lines, and a large photo
// beside it that changes to the line under the pointer or the keyboard focus. The photos are all in
// the page and only cross-fade, so nothing loads on hover. On phones the photo panel is hidden.
export function ServiceList({ items }: { items: ServiceListItem[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="svc-list">
      <ol>
        {items.map((s, i) => (
          <li key={s.slug} data-reveal style={{ "--i": i } as React.CSSProperties}>
            <Link
              className={i === active ? "svc-row is-active" : "svc-row"}
              href={s.href}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="svc-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="svc-text">
                <h2 className="svc-title">{s.title}</h2>
                {s.summary && <span className="svc-summary">{s.summary}</span>}
              </span>
              <ArrowIcon size={22} />
            </Link>
          </li>
        ))}
      </ol>
      <div className="svc-panel" aria-hidden="true">
        <div className="svc-frame">
          {items.map((s, i) => (
            <Image
              key={s.slug}
              className={i === active ? "svc-photo is-active" : "svc-photo"}
              src={s.photo}
              alt=""
              fill
              placeholder="blur"
              sizes="(min-width: 900px) 460px, 1px"
            />
          ))}
          <span className="svc-caption">{items[active]?.title}</span>
        </div>
      </div>
    </div>
  );
}
