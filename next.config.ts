import type { NextConfig } from "next";

// Security headers required by the spec (§8 Security).
// Matomo's origin is added only when it is configured. WhatsApp is a plain link (no embed).
let matomo = "";
try {
  matomo = process.env.NEXT_PUBLIC_MATOMO_URL ? new URL(process.env.NEXT_PUBLIC_MATOMO_URL).origin : "";
} catch {}

const isDev = process.env.NODE_ENV === "development";

// Staging: keep search engines out of every page, the Studio included.
const noindex = process.env.NEXT_PUBLIC_NOINDEX === "1";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `img-src 'self' data: https://cdn.sanity.io ${matomo}`.trim(),
      // Next's dev server needs eval (React refresh, source maps); production never gets it.
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${matomo}`.trim(),
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      // Office map on the Contact page (OpenStreetMap embed).
      "frame-src https://www.openstreetmap.org",
      `connect-src 'self' https://*.sanity.io https://*.api.sanity.io ${matomo}`.trim(),
      "form-action 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // Standalone output keeps the Docker image small for the OVH VPS.
  output: "standalone",
  // Trailing slashes are handled in the middleware, so old WordPress URLs ("/a-propos/")
  // reach their final page in a single 301 instead of a 308 followed by a 301.
  skipTrailingSlashRedirect: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  async headers() {
    return [
      // The embedded Studio needs a looser policy; the public site gets the strict one.
      { source: "/((?!studio).*)", headers: securityHeaders },
      ...(noindex ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : []),
    ];
  },
  // 301/410 from the old WordPress site are handled in src/middleware.ts (src/lib/legacy.ts).
};

export default nextConfig;
