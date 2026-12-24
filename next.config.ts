import { existsSync, readFileSync } from "node:fs";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { z } from "zod";
import { LOCALE_PATHS, LOCALES, pagePath, SITE_PAGES } from "./src/lib/locales";
import { securityHeaders } from "./src/lib/security-headers";

const SITE_BUILD_FILE = ".site-build.json";
const SCRIPT_HASH = /^'sha256-[A-Za-z0-9+/]{43}='$/;
const PAGE_ADDRESSES = SITE_PAGES.flatMap((page) =>
  LOCALES.map((locale) => pagePath(locale, page)),
);
// Anything else in a list, such as 'unsafe-inline', would open the policy.
const hashListSchema = z.array(z.string().regex(SCRIPT_HASH));
const siteBuildSchema = z.strictObject({
  buildId: z.string(),
  scriptHashes: z.strictObject({
    anyAddress: hashListSchema,
    // Only the pages of the site, and all of them: a pattern such as /:path* would give the scripts of
    // one page to every address.
    byPage: z.record(z.enum(PAGE_ADDRESSES), hashListSchema),
  }),
});
const NO_SCRIPT_HASHES = {
  anyAddress: [],
  byPage: Object.fromEntries(PAGE_ADDRESSES.map((address) => [address, []])),
};

// Written by scripts/build-site.mjs. Without it no inline script is allowed: closed, never open.
const siteBuild = existsSync(SITE_BUILD_FILE)
  ? siteBuildSchema.parse(JSON.parse(readFileSync(SITE_BUILD_FILE, "utf8")))
  : null;

const nextConfig = (phase: string): NextConfig => ({
  generateBuildId: () => siteBuild?.buildId ?? null,
  headers: () => {
    const isDevelopment = phase === PHASE_DEVELOPMENT_SERVER;
    const { anyAddress, byPage } = siteBuild?.scriptHashes ?? NO_SCRIPT_HASHES;
    // When two rules match, the last one wins: the general one comes first.
    const hashLists: [string, string[]][] = [
      ["/:path*", anyAddress],
      ...Object.entries(byPage),
      // A file of the build runs no inline script, so it does not carry the list.
      ["/_next/static/:path*", []],
    ];
    return hashLists.map(([source, scriptHashes]) => ({
      source,
      headers: securityHeaders({ isDevelopment, scriptHashes }),
    }));
  },
  redirects: () => [
    { source: "/en", destination: LOCALE_PATHS.en, permanent: true },
    // Sources ignore case, so this also covers /pt-BR. Never add one for /PT: it would redirect
    // /pt to itself.
    { source: "/pt-br", destination: LOCALE_PATHS.pt, permanent: true },
    {
      source: "/en/roadmap",
      destination: pagePath("en", "roadmap"),
      permanent: true,
    },
  ],
  // English lives in app/[lang] like the other languages, but its public address is the root.
  rewrites: () => ({
    beforeFiles: SITE_PAGES.map((page) => ({
      source: pagePath("en", page),
      destination: page === "home" ? "/en" : `/en/${page}`,
    })),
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
