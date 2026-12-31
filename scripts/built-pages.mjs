import { globSync, readFileSync } from "node:fs";

const PAGE_FILES = ".next/server/**/*.html";
// `next build` writes the pages in server/app, or in server/route-cache when the host sets
// NEXT_ADAPTER_PATH, as Vercel does (specs/002-landing/research.md).
const PAGE_FOLDER = /^\.next\/server\/(?:app|route-cache\/APP_PAGE\/[^/]+\/\$)(?=\/)/;
const PAGES_FOLDER = /^\.next\/server\/pages(?=\/)/;
const SITE_PAGES = [
  { route: "/en", address: "/", language: "en" },
  { route: "/pt", address: "/pt", language: "pt-BR" },
  { route: "/en/roadmap", address: "/roadmap", language: "en" },
  { route: "/pt/roadmap", address: "/pt/roadmap", language: "pt-BR" },
  { route: "/th", address: "/th", language: "th" },
];
// The 404 is written without a language: it speaks both.
const REQUIRED_PAGES = [...SITE_PAGES, { route: "/_not-found", language: undefined }];
// An error can answer at any address, so these pages have none of their own.
const APP_ERROR_ROUTES = ["/_not-found", "/_global-error"];
const PAGES_FOLDER_ERROR_ROUTES = ["/404", "/500"];

/** The public address of each page of the site. */
export const PAGE_ADDRESSES = SITE_PAGES.map(({ address }) => address);

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const readPrerenderedRoutes = () => readJson(".next/prerender-manifest.json").routes;

// A page has a data file of its own (.rsc); an image, robots.txt or the sitemap has none.
function readStaticRoutes() {
  const routes = readPrerenderedRoutes();
  return Object.keys(routes).filter((route) => routes[route].dataRoute?.endsWith(".rsc"));
}

// A page rendered on each visit writes no file, so nothing else here would see it.
function checkEveryPageIsStatic() {
  const prerendered = Object.values(readPrerenderedRoutes()).map(({ srcRoute }) => srcRoute);
  for (const [file, route] of Object.entries(readJson(".next/app-path-routes-manifest.json")))
    if (file.endsWith("/page") && !prerendered.includes(route))
      throw new Error(`${route} is not a static page.`);
}

/**
 * Throws on a page the tables above do not know: its scripts would join a list where nobody put them.
 * @param {string} name
 * @returns {string | null}
 */
function findAddress(name) {
  const isInPagesFolder = PAGES_FOLDER.test(name);
  const route = name.replace(isInPagesFolder ? PAGES_FOLDER : PAGE_FOLDER, "").replace(/\.html$/, "");
  if ((isInPagesFolder ? PAGES_FOLDER_ERROR_ROUTES : APP_ERROR_ROUTES).includes(route)) return null;

  const sitePage = isInPagesFolder ? undefined : SITE_PAGES.find((page) => page.route === route);
  if (!sitePage) throw new Error(`${route} has no address in scripts/built-pages.mjs.`);
  return sitePage.address;
}

/**
 * Every page the build wrote. Throws when one is missing or is not static: its scripts would be left out
 * of the policy.
 * The address is null for an error page.
 * @returns {{ name: string, html: string, address: string | null }[]}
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
  checkEveryPageIsStatic();
  return pages.map((page) => ({ ...page, address: findAddress(page.name) }));
}
