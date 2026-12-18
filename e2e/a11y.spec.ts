import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Automated WCAG 2.1 A/AA audit (axe-core) of each page template, desktop and phone (Chromium).
// Serious and critical issues fail the build; minor ones are printed for the next pass.
// Automated checks catch about half of the WCAG issues: keyboard and screen reader passes stay manual.
const pages = [
  "/fr",
  "/fr/expertises",
  "/fr/expertises/ia-et-conformite",
  "/fr/secteurs",
  "/fr/publications",
  "/fr/references-clients",
  "/fr/carrieres",
  "/fr/a-propos",
  "/fr/contact",
  "/fr/afrique",
  "/fr/mentions-legales",
];

test.describe("accessibility", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "axe runs in Chromium");

  for (const path of pages) {
    test(`${path} has no serious WCAG 2.1 AA issue`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        // Third-party map (OpenStreetMap): not ours to fix.
        .exclude("iframe")
        // Large pale "01, 02…" numbers: pure decoration (aria-hidden), exempt from WCAG 1.4.3.
        .exclude(".service-num")
        .exclude(".industry-num")
        .analyze();
      const blocking = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      for (const v of violations.filter((x) => !blocking.includes(x))) console.log(`[a11y minor] ${path} ${v.id}: ${v.help}`);
      expect(blocking.map((v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
});
