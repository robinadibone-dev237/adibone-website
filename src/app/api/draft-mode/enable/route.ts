import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { previewClient, previewToken } from "@/sanity/client";

// Called by the Studio's "Aperçu" tool (Presentation) with a one-time secret it creates in Sanity:
// the secret is checked against Sanity with the read token, then the draft-mode cookie is set.
const handler = defineEnableDraftMode({ client: previewClient });

export async function GET(request: Request) {
  if (!previewToken) return new Response("Draft preview is not configured (SANITY_API_READ_TOKEN).", { status: 501 });
  return handler.GET(request);
}
