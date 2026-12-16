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
  // No try/catch on purpose: if Sanity is down during a rebuild, Next keeps serving
  // the last good version of the page instead of replacing it with empty content.
  return client.fetch<T>(query, params, { next: { tags: [SANITY_TAG], revalidate: 3600 } });
}
