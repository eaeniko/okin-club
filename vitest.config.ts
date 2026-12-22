import { defineConfig } from "vitest/config";

// Two projects: plain logic runs in Node; components (.tsx) run in jsdom, a browser stand-in.
// Async Server Components are not supported by Vitest: Playwright tests them end-to-end, in
// tests/e2e/.
export default defineConfig({
  // Resolves the "@/" alias from tsconfig.json (built into Vite 8; projects inherit it).
  resolve: {
    tsconfigPaths: true,
    // Next.js resolves "server-only" by itself; here it becomes the empty module Next.js ships.
    alias: { "server-only": "next/dist/compiled/server-only/empty.js" },
  },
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
