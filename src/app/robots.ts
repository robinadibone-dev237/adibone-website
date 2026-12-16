import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { entityFromHost, entityOrigin } from "@/lib/entity";

// One robots.txt per host, each pointing to its own sitemap.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = entityOrigin(entityFromHost((await headers()).get("host")));
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/studio", "/api/"] }],
    sitemap: `${origin}/sitemap.xml`,
  };
}
