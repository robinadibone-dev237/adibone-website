import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale, negotiateLocale } from "@/i18n/config";
import { entityFromHost } from "@/lib/entity";
import { isGone, legacyRedirect } from "@/lib/legacy";

// Public URL:   africa.adibone-ts.com/fr/expertises/ia-et-conformite
// Internal URL: /africa/fr/expertises/ia-et-conformite
// The entity is never visible in the path, so pages stay statically rendered per entity.
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const firstSegment = pathname.split("/")[1];

  // Link preview images are published under their internal path (/france/fr/opengraph-image-…):
  // serve them as they are instead of treating "france" as an unknown language.
  if (/^\/(france|africa)\/(en|fr|es)(\/.*)?\/(opengraph|twitter)-image[^/]*$/.test(pathname)) return NextResponse.next();

  if (!isLocale(firstSegment)) {
    // Old WordPress URLs: 301 for real pages, 410 for theme demo content.
    const legacy = legacyRedirect(pathname);
    if (legacy) return NextResponse.redirect(new URL(legacy, request.url), 301);
    if (isGone(pathname)) return new NextResponse("Gone", { status: 410, headers: { "X-Robots-Tag": "noindex" } });
  }

  // One canonical form without trailing slash.
  // (A plain URL, not nextUrl.clone(): NextURL would re-append the slash it was built with.)
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const url = new URL(request.url);
    url.pathname = pathname.replace(/\/+$/, "");
    return NextResponse.redirect(url, 308);
  }

  if (!isLocale(firstSegment)) {

    // No language prefix: redirect to the remembered or detected language.
    const locale = negotiateLocale(
      request.cookies.get(LOCALE_COOKIE)?.value,
      request.headers.get("accept-language"),
    );
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const entity = entityFromHost(request.headers.get("host"));
  const url = request.nextUrl.clone();
  url.pathname = `/${entity}${pathname}`;
  url.search = search;

  const response = NextResponse.rewrite(url);
  // Remember the language the visitor is reading (spec §9: detected, then remembered).
  if (request.cookies.get(LOCALE_COOKIE)?.value !== firstSegment) {
    response.cookies.set(LOCALE_COOKIE, firstSegment, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}

export const config = {
  // Skip Next internals, the embedded Studio, API routes and static files (except the legacy xmlrpc.php).
  matcher: ["/((?!_next|studio|api|.*\\.(?!php$)[^/]*$).*)"],
};
