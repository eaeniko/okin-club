import { defineConfig, devices } from "@playwright/test";

const SERVER_URL = "http://localhost:3100";

// Runs against the production build: run `pnpm build` first.
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: SERVER_URL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm start --port 3100",
    url: SERVER_URL,
    reuseExistingServer: false,
  },
});
