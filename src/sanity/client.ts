import { createClient, type QueryParams } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "./env";

export const client = createClient({
  projectId: projectId || "missing",
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
});

// Every Sanity read carries this tag; /api/revalidate clears it when an editor publishes.
export const SANITY_TAG = "sanity";

// Pages are static. They are rebuilt right after a publish (webhook) and, as a safety net
// if the webhook is not set up or fails, at most every hour.
export async function sanityFetch<T>(query: string, params: QueryParams = {}, fallback: T): Promise<T> {
  if (!isSanityConfigured) return fallback;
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
