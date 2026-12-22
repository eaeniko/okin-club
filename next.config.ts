import { existsSync, readFileSync } from "node:fs";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { z } from "zod";
import { LOCALE_PATHS } from "./src/lib/locales";
import { securityHeaders } from "./src/lib/security-headers";

const SITE_BUILD_FILE = ".site-build.json";
const siteBuildSchema = z.strictObject({
  buildId: z.string(),
  scriptHashes: z.array(z.string()),
});

// Written by scripts/build-site.mjs. Without it no inline script is allowed: closed, never open.
const siteBuild = existsSync(SITE_BUILD_FILE)
  ? siteBuildSchema.parse(JSON.parse(readFileSync(SITE_BUILD_FILE, "utf8")))
  : null;

const nextConfig = (phase: string): NextConfig => ({
  generateBuildId: () => siteBuild?.buildId ?? null,
  headers: () => [
    {
      source: "/:path*",
      headers: securityHeaders({
        isDevelopment: phase === PHASE_DEVELOPMENT_SERVER,
        scriptHashes: siteBuild?.scriptHashes ?? [],
      }),
    },
  ],
  redirects: () => [
    { source: "/en", destination: LOCALE_PATHS.en, permanent: true },
    // Sources ignore case, so this also covers /pt-BR. Never add one for /PT: it would redirect
    // /pt to itself.
    { source: "/pt-br", destination: LOCALE_PATHS.pt, permanent: true },
  ],
  // English lives in app/[lang] like the other languages, but its public address is the root.
  rewrites: () => ({
    beforeFiles: [{ source: LOCALE_PATHS.en, destination: "/en" }],
    afterFiles: [],
    fallback: [],
  }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
});

export default nextConfig;
