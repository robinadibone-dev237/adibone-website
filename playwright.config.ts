import { defineConfig, devices } from "@playwright/test";

// End-to-end and accessibility tests (spec §8: browsers, WCAG 2.1 AA).
// CI: against the production build (npm run build, then npm start, started here).
// Locally: E2E_BASE_URL=http://localhost:3000 with the dev server running, and
// E2E_CHANNEL=msedge to use the installed Edge instead of downloading browsers.
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const channel = process.env.E2E_CHANNEL;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    // Skips the loading screen and the page curtain: the tests check content, not animations.
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], channel } },
    ...(channel
      ? []
      : [
          { name: "firefox", use: { ...devices["Desktop Firefox"] } },
          { name: "webkit", use: { ...devices["Desktop Safari"] } },
          { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
          { name: "mobile-safari", use: { ...devices["iPhone 14"] } },
        ]),
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npm run start", url: baseURL, reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
