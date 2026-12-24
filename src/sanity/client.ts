// Plain @sanity/client, not the "next-sanity" barrel: importing that one from server code made Next ship
// its live/preview client components (about 60 KB compressed) to every visitor.
import { createClient, type QueryParams } from "@sanity/client";
import { draftMode } from "next/headers";
import { apiVersion, dataset, isSanityConfigured, projectId } from "./env";

export const client = createClient({
  projectId: projectId || "missing",
  dataset,
  apiVersion,
  // No Sanity CDN: the publish webhook rebuilds pages within a second, sometimes before the CDN
  // has dropped its copy, and the page then kept the old text for up to an hour (seen 2026-12-18).
  // Pages are static, so Sanity is only queried when a page is rebuilt: the live API is fine.
  useCdn: false,
  perspective: "published",
});

// Draft preview (Studio > Aperçu): a read-only "Viewer" token, server side only, never NEXT_PUBLIC.
// Without it the preview is simply unavailable and the site works as before.
export const previewToken = process.env.SANITY_API_READ_TOKEN;
// Stega: in the preview only, each text carries invisible markers saying which document and field it
// comes from. That is how the Aperçu lists the documents of the page and lets the editor click a
// text to open its field. Values the code compares or turns into links are left untouched.
const notForStega = new Set(["language", "entity", "entities", "pageKey", "category", "contract", "country", "currency"]);
export const previewClient = client.withConfig({
  token: previewToken,
  useCdn: false,
  perspective: "drafts",
  stega: {
    enabled: true,
    studioUrl: "/studio",
    filter: (props) => {
      if (props.sourceDocument?._type === "entitySettings") return false;
      // Whole path, so the items of a list (entities[0]) are skipped too.
      if (props.sourcePath.some((key) => typeof key === "string" && notForStega.has(key))) return false;
      return props.filterDefault(props);
    },
  },
});

// Every Sanity read carries this tag; /api/revalidate clears it when an editor publishes.
export const SANITY_TAG = "sanity";

// True while an editor previews drafts. Outside a request (build-time params, sitemap generation)
// draftMode() throws: that is never a preview.
async function isPreview(): Promise<boolean> {
  if (!previewToken) return false;
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

// Pages are static. They are rebuilt right after a publish (webhook) and, as a safety net
// if the webhook is not set up or fails, at most every hour.
export async function sanityFetch<T>(query: string, params: QueryParams = {}, fallback: T): Promise<T> {
  if (!isSanityConfigured) return fallback;
  // Preview: drafts, never cached (Next renders the page on each request in draft mode).
  if (await isPreview()) return previewClient.fetch<T>(query, params, { cache: "no-store" });
  const request = client.fetch<T>(query, params, { next: { tags: [SANITY_TAG], revalidate: 3600 } });
  // In production, no catch on purpose: if Sanity is down during a rebuild, Next keeps serving
  // the last good version of the page instead of replacing it with empty content.
  if (process.env.NODE_ENV === "production") return request;
  // In development a slow or broken network should not block the page: show the fallback content.
  return request.catch((error: unknown) => {
    console.warn(`[sanity] unreachable, showing fallback content (${error instanceof Error ? error.message : error})`);
    return fallback;
  });
}
