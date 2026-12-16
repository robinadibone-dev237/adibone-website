// Old WordPress URLs (from adibone-ts.com/wp-sitemap.xml, 16 Dec 2026).
// Real pages get a 301 to their new French equivalent (the old site was in French).
// Leftover theme demo content (portfolio, demo posts, tags) gets a 410 Gone so search engines drop it.

export const legacyRedirects: Record<string, string> = {
  "/contact": "/fr/contact",
  "/a-propos": "/fr/a-propos",
  "/our-team": "/fr/a-propos#leadership",
  "/our-team/single-team": "/fr/a-propos#leadership",
  "/services": "/fr/expertises",
  "/services/web-development": "/fr/expertises/developpement-sur-mesure",
  "/services/mobile-development": "/fr/expertises/developpement-sur-mesure",
  "/blog": "/fr/publications",
};

const gonePatterns = [
  /^\/portfolio(\/|$)/,
  /^\/portfolio-category(\/|$)/,
  /^\/category(\/|$)/,
  /^\/tag(\/|$)/,
  /^\/elements(\/|$)/,
  /^\/maintenance-page(\/|$)/,
  /^\/building-data-analytics-software(\/|$)/,
  /^\/you-have-a-great-business-idea-2(\/|$)/,
  /^\/plan-your-project-with-your-software(\/|$)/,
  /^\/wp-(admin|login|content|includes|json)/,
  /^\/xmlrpc\.php$/,
  /^\/feed(\/|$)/,
];

export function legacyRedirect(pathname: string): string | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return legacyRedirects[clean] ?? null;
}

export function isGone(pathname: string): boolean {
  return gonePatterns.some((re) => re.test(pathname));
}
