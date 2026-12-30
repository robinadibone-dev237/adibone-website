"use client";

import { useEffect } from "react";

// Safety net for the two inline scripts of the site layout (theme, loading screen). Next.js sends
// some pages, such as the 404 for an unknown address, as an error shell that React fills in the
// browser, and scripts added that way never run. Then <html> has no data-theme: apply the saved
// choice or the device setting (same rule as the inline script), and mark the intro as done so
// heroes on the following pages appear at once, as they do after a normal first page.
export function BootFallback() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme) return;
    let theme: string | null = null;
    try {
      theme = localStorage.getItem("theme");
    } catch {
      // Storage blocked: fall back to the device setting.
    }
    if (theme !== "dark" && theme !== "light") theme = window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.dataset.theme = theme;
    root.setAttribute("data-preloader-gone", "");
    const timer = window.setTimeout(() => root.setAttribute("data-intro-done", ""), 900);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
