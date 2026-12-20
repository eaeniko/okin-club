import { defineConfig } from "vitest/config";

// Two projects: plain logic runs in Node; components (.tsx) run in jsdom, a browser stand-in.
// Async Server Components are not supported by Vitest: they will be tested end-to-end with
// Playwright in tests/e2e/ (not installed yet).
export default defineConfig({
  // Resolves the "@/" alias from tsconfig.json (built into Vite 8; projects inherit it).
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        test: {
          name: "node",
          include: ["src/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        test: {
          name: "dom",
          include: ["src/**/*.test.tsx"],
          environment: "jsdom",
          setupFiles: ["./tests/setup-dom.ts"],
        },
      },
    ],
  },
});
