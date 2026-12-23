"use client";

import { useEffect, useState } from "react";

// Light / dark switch. The theme lives on <html data-theme>, set before the first paint by the
// inline script in the site layout (saved choice, else the device setting). The button only flips
// it and saves the choice. aria-pressed is filled in once mounted, as the server can't know it.
// Both icons are rendered; CSS shows the moon in light mode and the sun in dark mode.
// variant "inline" (phone drawer): the label is shown next to the icon.
export function ThemeToggle({ label, variant }: { label: string; variant?: "inline" }) {
  const inline = variant === "inline";
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  const toggle = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode or storage blocked: the choice holds for this page only.
    }
    setDark(next === "dark");
  };

  return (
    <button
      type="button"
      className={inline ? "theme-toggle theme-toggle-inline" : "theme-toggle"}
      aria-label={inline ? undefined : label}
      aria-pressed={dark ?? undefined}
      title={inline ? undefined : label}
      onClick={toggle}
    >
      <svg
        className="theme-moon"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
      <svg
        className="theme-sun"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
      {inline && <span>{label}</span>}
    </button>
  );
}
