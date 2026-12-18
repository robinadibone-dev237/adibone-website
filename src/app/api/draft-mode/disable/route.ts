import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

// "Quitter l'aperçu": back to the published site. Only a same-site path is accepted as destination.
export async function GET(request: Request) {
  (await draftMode()).disable();
  const url = new URL(request.url);
  const to = url.searchParams.get("to");
  const path = to && to.startsWith("/") && !to.startsWith("//") ? to : "/";
  return NextResponse.redirect(new URL(path, url.origin));
}
