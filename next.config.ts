import type { NextConfig } from "next";
import { LOCALE_PATHS } from "./src/lib/locales";

const nextConfig: NextConfig = {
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
};

export default nextConfig;
