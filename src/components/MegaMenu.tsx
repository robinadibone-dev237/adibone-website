"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuEntry } from "@/lib/navigation";

type Props = { entries: MenuEntry[]; labels: { open: string; close: string }; footer?: React.ReactNode };

// Desktop: each entry opens a panel under the header.
// Mobile (< 960px): a drawer where each entry expands in place.
// Keyboard: buttons toggle panels, Escape closes and returns focus to the trigger.
export function MegaMenu({ entries, labels, footer }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close everything after navigation.
  useEffect(() => {
    setOpenId(null);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (openId) {
        rootRef.current?.querySelector<HTMLButtonElement>(`[data-trigger="${openId}"]`)?.focus();
        setOpenId(null);
      } else if (drawerOpen) {
        setDrawerOpen(false);
        rootRef.current?.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
      }
    }
    function onPointer(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpenId(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openId, drawerOpen]);

  // No page scroll behind the open drawer, and no keyboard or screen reader access to it either:
  // Tab stays in the header and the drawer (WCAG 2.4.3 focus order).
  useEffect(() => {
    document.body.classList.toggle("no-scroll", drawerOpen);
    const behind = drawerOpen ? [...document.querySelectorAll<HTMLElement>("main, .site-footer, .whatsapp-fab, .back-to-top")] : [];
    behind.forEach((el) => (el.inert = true));
    return () => {
      document.body.classList.remove("no-scroll");
      behind.forEach((el) => (el.inert = false));
    };
  }, [drawerOpen]);

  return (
    <div className="mega" ref={rootRef}>
      <button
        type="button"
        className="menu-toggle"
        aria-expanded={drawerOpen}
        aria-controls="main-menu"
        onClick={() => setDrawerOpen((v) => !v)}
      >
        <span className="burger" aria-hidden="true" />
        {drawerOpen ? labels.close : labels.open}
      </button>

      <nav id="main-menu" className={`main-nav${drawerOpen ? " is-open" : ""}`} aria-label="Main">
        <ul className="mega-list">
          {entries.map((entry) => {
            const isOpen = openId === entry.id;
            return (
              <li key={entry.id} className="mega-item">
                <button
                  type="button"
                  className="mega-trigger"
                  data-trigger={entry.id}
                  aria-expanded={isOpen}
                  aria-controls={`panel-${entry.id}`}
                  onClick={() => setOpenId(isOpen ? null : entry.id)}
                >
                  {entry.label}
                  <svg className="chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div id={`panel-${entry.id}`} className="mega-panel" hidden={!isOpen}>
                  <div className="mega-panel-inner">
                    <Link className="mega-heading" href={entry.href}>
                      {entry.label}
                    </Link>
                    <ul className="mega-links">
                      {entry.links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href}>{link.label}</Link>
                        </li>
                      ))}
                    </ul>
                    {entry.overview && (
                      <Link className="mega-overview" href={entry.overview.href}>
                        {entry.overview.label} →
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {footer && <div className="drawer-footer">{footer}</div>}
      </nav>
    </div>
  );
}
