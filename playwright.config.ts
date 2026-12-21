import { defineConfig, devices } from "@playwright/test";

const SERVER_URL = "http://localhost:3100";

// Runs against the production build: run `pnpm build` first.
export default defineConfig({
  testDir: "tests/e2e",
  // A forgotten test.only would skip the other tests and leave CI green.
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: SERVER_URL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm start --port 3100",
    url: SERVER_URL,
    reuseExistingServer: false,
  },
});
