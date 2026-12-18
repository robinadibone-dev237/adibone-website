import { expect, test } from "@playwright/test";

// Keyboard and motion controls (WCAG 2.1.1 keyboard, 2.4.1 skip link, 2.4.3 focus order, 2.2.2 pause).

test("skip link is the first stop and jumps to the content", async ({ page, isMobile }) => {
  test.skip(isMobile, "no Tab key on touch screens");
  await page.goto("/fr");
  await page.keyboard.press("Tab");
  const skip = page.locator(".skip-link");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
});

test("Escape closes a menu panel and gives focus back to its button", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop mega menu");
  await page.goto("/fr");
  const trigger = page.locator(".mega-trigger").first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".mega-panel:not([hidden])").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".mega-panel:not([hidden])")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("open phone drawer keeps the page behind out of reach", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the drawer only exists on small screens");
  await page.goto("/fr");
  const main = page.locator("main#main");
  await page.locator(".menu-toggle").click();
  await expect(page.locator("#main-menu")).toHaveClass(/is-open/);
  await expect(main).toHaveJSProperty("inert", true);
  await expect(page.locator(".site-footer")).toHaveJSProperty("inert", true);
  await page.keyboard.press("Escape");
  await expect(page.locator("#main-menu")).not.toHaveClass(/is-open/);
  await expect(page.locator(".menu-toggle")).toBeFocused();
  await expect(main).toHaveJSProperty("inert", false);
});

test.describe("motion can be paused", () => {
  // The config turns motion off for every test; these ones need it on.
  test.use({ reducedMotion: "no-preference" });

  test("hero slideshow pause button", async ({ page }) => {
    await page.goto("/fr");
    const pause = page.locator(".hero-pause");
    await expect(pause).toHaveAttribute("aria-pressed", "false");
    await pause.click();
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".hero-progress-bar")).toHaveClass(/is-static/);
  });

  test("keyword strip pause button", async ({ page }) => {
    await page.goto("/fr");
    const pause = page.locator(".marquee-toggle");
    await pause.scrollIntoViewIfNeeded();
    await pause.click();
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".marquee")).toHaveClass(/is-paused/);
    const state = await page.locator(".marquee-track").evaluate((el) => getComputedStyle(el).animationPlayState);
    expect(state).toBe("paused");
  });

  test("no pause buttons when the visitor asks for reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".hero-pause")).toHaveCount(0);
    await expect(page.locator(".marquee-toggle")).toBeHidden();
  });
});
