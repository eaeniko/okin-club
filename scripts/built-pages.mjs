import { globSync, readFileSync } from "node:fs";

const PAGE_FILES = ".next/server/**/*.html";
// `next build` writes the pages in server/app, or in server/route-cache when the host sets
// NEXT_ADAPTER_PATH, as Vercel does (specs/002-landing/research.md).
const PAGE_FOLDER = /^\.next\/server\/(?:app|route-cache\/APP_PAGE\/[^/]+\/\$)(?=\/)/;
// The 404 is written without a language: it speaks both.
const REQUIRED_PAGES = [
  { route: "/en", language: "en" },
  { route: "/pt", language: "pt-BR" },
  { route: "/en/roadmap", language: "en" },
  { route: "/pt/roadmap", language: "pt-BR" },
  { route: "/_not-found", language: undefined },
];

// A page has a data file of its own (.rsc); an image, robots.txt or the sitemap has none.
function readStaticRoutes() {
  const { routes } = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
  return Object.keys(routes).filter((route) => routes[route].dataRoute?.endsWith(".rsc"));
}

/**
 * Every page the build wrote. Throws when one is missing: its scripts would be left out of the policy.
 * @returns {{ name: string, html: string }[]}
 */
export function readBuiltPages() {
  const pages = globSync(PAGE_FILES).map((name) => ({ name, html: readFileSync(name, "utf8") }));
  const findPage = (route) =>
    pages.find(({ name }) => name.replace(PAGE_FOLDER, "") === `${route}.html`);

  const staticRoutes = readStaticRoutes();
  for (const route of staticRoutes)
    if (!findPage(route)) throw new Error(`No file found for ${route} in ${PAGE_FILES}.`);

  for (const { route, language } of REQUIRED_PAGES) {
    if (!staticRoutes.includes(route)) throw new Error(`${route} is not a static page.`);
    if (language && !findPage(route).html.includes(`<html lang="${language}"`))
      throw new Error(`${route} has no lang="${language}".`);
  }
  return pages;
}
