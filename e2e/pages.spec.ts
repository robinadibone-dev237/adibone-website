import { expect, test } from "@playwright/test";
import { legalPages, legalPath, locales, sectionPath, sections, type SectionKey } from "../src/i18n/config";

// Every fixed page of the site, in every language. HTTP only: run once (Chromium project).
const fixedPages = locales.flatMap((l) => [
  `/${l}`,
  ...(Object.keys(sections) as SectionKey[]).map((s) => sectionPath(l, s)),
  ...(Object.keys(legalPages) as (keyof typeof legalPages)[]).map((k) => legalPath(l, k)),
]);

test.describe("routes", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "HTTP checks run once");

  for (const path of fixedPages) {
    test(`${path} answers 200 with a title and one h1`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toMatch(/<title>[^<]+<\/title>/);
      expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    });
  }

  test("unknown page answers 404", async ({ request }) => {
    expect((await request.get("/fr/cette-page-n-existe-pas")).status()).toBe(404);
  });

  test("old WordPress pages are redirected (301) or gone (410)", async ({ request }) => {
    const moved = await request.get("/a-propos", { maxRedirects: 0 });
    expect(moved.status()).toBe(301);
    expect(moved.headers().location).toContain("/fr/a-propos");
    expect((await request.get("/portfolio/demo", { maxRedirects: 0 })).status()).toBe(410);
  });

  test("Africa host serves the Africa site", async ({ request }) => {
    const res = await request.get("/fr/afrique", { headers: { host: "africa.localhost:3000" } });
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain("Adibone Technology Services Africa");
  });

  test("security headers are sent", async ({ request }) => {
    const headers = (await request.get("/fr")).headers();
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["strict-transport-security"]).toBeTruthy();
  });
});
