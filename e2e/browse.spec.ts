import { expect, test, type Page } from "@playwright/test";

// Main pages and interactions, in every browser of the config (desktop and mobile).
const keyPages = ["/fr", "/fr/expertises", "/fr/expertises/ia-et-conformite", "/fr/contact", "/fr/a-propos", "/en", "/es"];

// Uncaught script errors make a test fail. The OpenStreetMap embed (Contact) is a third party
// and needs WebGL, which headless Firefox in CI lacks: it is not loaded, only our own code is checked.
async function trackErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  await page.route("https://*.openstreetmap.org/**", (route) => route.abort());
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

for (const path of keyPages) {
  test(`${path} renders without script errors`, async ({ page }) => {
    const errors = await trackErrors(page);
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("footer")).toBeAttached();
    expect(errors).toEqual([]);
  });
}

test("menu opens and leads to a page", async ({ page, isMobile }) => {
  await page.goto("/fr");
  if (isMobile) {
    await page.locator(".menu-toggle").click();
    await expect(page.locator("#main-menu")).toHaveClass(/is-open/);
  }
  await page.locator(".mega-trigger").first().click();
  const panel = page.locator(".mega-panel:not([hidden])").first();
  await expect(panel).toBeVisible();
  // First sub-page link (the panel heading is hidden in the phone drawer).
  await panel.locator(".mega-links a").first().click();
  await expect(page).not.toHaveURL(/\/fr$/);
  await expect(page.locator("h1")).toBeVisible();
});

test("language switch keeps the page", async ({ page, isMobile }) => {
  test.skip(isMobile, "the picker sits in the drawer on phones; covered on desktop");
  await page.goto("/fr/contact");
  await page.locator(".region-button").click();
  await page.locator('.region-panel a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/en\/contact$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("quote form flags missing fields instead of sending", async ({ page }) => {
  await page.goto("/fr/contact");
  const form = page.locator("#form form");
  // Once hydrated, the form validates itself (novalidate) and marks the fields in error.
  await expect(form).toHaveAttribute("novalidate", "");
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
  await expect(page).toHaveURL(/\/fr\/contact/);
});
