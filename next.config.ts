import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { LOCALE_PATHS } from "./src/lib/locales";
import { securityHeaders } from "./src/lib/security-headers";

const nextConfig = (phase: string): NextConfig => ({
  headers: () => [
    {
      source: "/:path*",
      headers: securityHeaders(phase === PHASE_DEVELOPMENT_SERVER),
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
