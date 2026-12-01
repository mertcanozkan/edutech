import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against a seeded database (`npm run db:seed`).
 * Locally the dev server is reused if it's already running; in CI the
 * production build is started (`npm run build` first).
 * Set PW_CHROMIUM_PATH to use a pre-installed Chromium binary.
 */
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  timeout: 60_000,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "off",
    launchOptions: { executablePath },
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"], launchOptions: { executablePath } } },
  ],
  webServer: {
    command: process.env.CI ? "npm run start" : "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    env: { DISABLE_RATE_LIMIT: "1" },
    timeout: 120_000,
  },
});
