import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SANITY_TAG } from "@/sanity/client";

// On-demand revalidation: a Sanity webhook calls this route on every publish, unpublish
// or delete, and every page that read Sanity content is rebuilt on its next visit.
// Sanity → API → Webhooks: URL https://adibone-ts.com/api/revalidate, method POST,
// trigger on create/update/delete, projection {_type}, secret = SANITY_REVALIDATE_SECRET.
// The site is small, so one tag for all content keeps things simple and always correct.
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: "not configured" }, { status: 503 });

  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(request, secret, true);
    if (!isValidSignature) return NextResponse.json({ ok: false, error: "invalid signature" }, { status: 401 });
    revalidateTag(SANITY_TAG);
    return NextResponse.json({ ok: true, type: body?._type ?? null });
  } catch (error) {
    console.error("[revalidate]", error);
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
