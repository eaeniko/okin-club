import { defineConfig, devices } from "@playwright/test";

const SERVER_URL = "http://localhost:3100";
const EVERY_BROWSER = /@every-browser/;

// Runs against the production build: run `pnpm build` first.
export default defineConfig({
  testDir: "tests/e2e",
  // A forgotten test.only would skip the other tests and leave CI green.
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: SERVER_URL },
  // Chromium runs every test. The other two engines run what depends on the browser most: the dialog
  // and its focus, the effects modes and the still results (AC-28).
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "firefox",
      grep: EVERY_BROWSER,
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      grep: EVERY_BROWSER,
      use: { ...devices["Desktop Safari"] },
    },
  ],
  webServer: {
    command: "pnpm start --port 3100",
    url: SERVER_URL,
    reuseExistingServer: false,
  },
});
