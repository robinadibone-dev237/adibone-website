import localFont from "next/font/local";

// Brand fonts (spec §6), variable woff2 files from @fontsource, served by the site itself:
// no request to Google at build time (blocked on some networks) nor in the visitor's
// browser (GDPR). Latin subset only: it covers English, French and Spanish.
export const heading = localFont({
  src: "../../node_modules/@fontsource-variable/baloo-2/files/baloo-2-latin-wght-normal.woff2",
  weight: "400 800",
  variable: "--font-baloo",
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});

export const body = localFont({
  src: "../../node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--font-source",
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});
