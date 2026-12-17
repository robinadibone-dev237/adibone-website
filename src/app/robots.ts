import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { entityFromHost, entityOrigin } from "@/lib/entity";

// One robots.txt per host, each pointing to its own sitemap.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = entityOrigin(entityFromHost((await headers()).get("host")));
  // Staging (NEXT_PUBLIC_NOINDEX=1) must never be indexed: it would duplicate the real site.
  if (process.env.NEXT_PUBLIC_NOINDEX === "1") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/studio", "/api/"] }],
    sitemap: `${origin}/sitemap.xml`,
  };
}
