import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const SCRIPTS = [
  "build-site.mjs",
  "built-pages.mjs",
  "inline-script-hashes.mjs",
  "shipped-policy.mjs",
];
const NEXT_COMMAND = "node_modules/next/dist/bin/next";
// What the fake "next build" writes. It reads this file because Semgrep, in the CI, takes a value
// pasted into code that has a script tag for an injection.
const FAKE_DATA = "fake-build.json";
const PAGES = {
  "/en": '<html lang="en">',
  "/pt": '<html lang="pt-BR">',
  "/en/roadmap": '<html lang="en">',
  "/pt/roadmap": '<html lang="pt-BR">',
  "/th": '<html lang="th">',
  "/_not-found": "<html>",
};
// 17 characters of "script-src 'self'", and 54 for each hash and the space before it.
const [SCRIPT_SRC_LENGTH, HASH_LENGTH] = [17, 54];
// Every page also lists the scripts of the four error pages.
const [ERROR_SCRIPTS, PAGE_SCRIPTS] = [4, 5];
// Where `next build` writes a page: by itself, and when the host sets NEXT_ADAPTER_PATH (Vercel).
const LAYOUTS = { plain: "app", adapter: "route-cache/APP_PAGE/0a1b/$" };

// The folder in src/app that writes a page: one for both languages. The Thai page has its own.
function sourceRoute(route: string) {
  return route.replace(/^\/(?:en|pt)(?=\/|$)/, "/[lang]");
}

type FakeBuild = Readonly<{
  layout?: keyof typeof LAYOUTS;
  // Code of the fake: the page data of a `route`, and the policy of a `source` from its `scriptHashes`.
  pageData?: string;
  scriptSources?: string;
  pages?: Record<string, string>;
  // Prerendered pages with no file on the disk.
  lost?: string[];
  // Pages rendered on each visit: Next.js writes no file for them.
  dynamicPages?: string[];
  // Names in the `pages` folder, where Next.js writes only its two old error pages.
  pagesFolder?: string[];
  // Sources of header rules that next.config.ts does not have today.
  extraRules?: string[];
}>;

let site = "";

// Runs the real script in a folder of its own, where "next build" only writes the files it reads.
function buildSite({
  layout = "plain",
  pageData = '"text"',
  scriptSources = "[\"'self'\", ...scriptHashes]",
  pages = PAGES,
  lost = [],
  dynamicPages = [],
  pagesFolder = ["404", "500"],
  extraRules = [],
}: FakeBuild = {}) {
  const appRoutes = [...Object.keys(PAGES).map(sourceRoute), ...dynamicPages];
  const fakeData = {
    pages,
    lost,
    pagesFolder,
    extraRules,
    routes: Object.fromEntries(
      Object.keys(pages).map((route) => [
        route,
        { srcRoute: sourceRoute(route), dataRoute: `${route}.rsc` },
      ]),
    ),
    appPaths: Object.fromEntries(
      appRoutes.map((route) => [`${route === "/" ? "" : route}/page`, route]),
    ),
  };
  writeFileSync(path.join(site, FAKE_DATA), JSON.stringify(fakeData));
  writeFileSync(
    path.join(site, NEXT_COMMAND),
    `const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
     const { pages, lost, pagesFolder, extraRules, routes, appPaths } = JSON.parse(readFileSync("${FAKE_DATA}", "utf8"));
     const lists = JSON.parse(readFileSync(".site-build.json", "utf8")).scriptHashes;
     const folder = ".next/server/${LAYOUTS[layout]}";
     for (const language of ["en", "pt"]) mkdirSync(folder + "/" + language, { recursive: true });
     mkdirSync(".next/server/pages", { recursive: true });
     const script = (route) =>
       "<script>self.__next_f.push(" + JSON.stringify([1, route + String(${pageData})]) + ")</script>";
     for (const [route, html] of Object.entries(pages))
       if (!lost.includes(route))
         writeFileSync(folder + route + ".html", html + script(route));
     for (const file of [folder + "/_global-error", ...pagesFolder.map((name) => ".next/server/pages/" + name)])
       writeFileSync(file + ".html", "<html>" + script(file));
     routes["/robots.txt"] = { srcRoute: "/robots.txt", dataRoute: null };
     appPaths["/api/route"] = "/api";
     writeFileSync(".next/app-path-routes-manifest.json", JSON.stringify(appPaths));
     writeFileSync(".next/prerender-manifest.json", JSON.stringify({ routes }));
     const rules = [["/:path*", lists.anyAddress], ...Object.entries(lists.byPage), ["/_next/static/:path*", []]];
     for (const source of extraRules) rules.push([source, []]);
     const headers = rules.map(([source, scriptHashes]) => ({
       source,
       headers: [{ key: "Content-Security-Policy", value: "script-src " + ${scriptSources}.join(" ") }],
     }));
     writeFileSync(".next/routes-manifest.json", JSON.stringify({ headers }));`,
  );
  return spawnSync(process.execPath, ["scripts/build-site.mjs"], {
    cwd: site,
    encoding: "utf8",
  });
}

beforeEach(() => {
  site = mkdtempSync(path.join(tmpdir(), "okin-build-site-"));
  mkdirSync(path.join(site, path.dirname(NEXT_COMMAND)), { recursive: true });
  for (const script of SCRIPTS)
    cpSync(path.join("scripts", script), path.join(site, "scripts", script));
});

afterEach(() => {
  rmSync(site, { recursive: true });
});

describe("build-site.mjs", () => {
  it.each(["plain", "adapter"] as const)(
    "AC-24: the build passes with the pages in the %s layout",
    (layout) => {
      const { status, stdout, stderr } = buildSite({ layout });

      expect(stderr).toBe("");
      expect(status).toBe(0);
      expect(stdout).toContain(
        `Content Security Policy of /pt: ${String(PAGE_SCRIPTS)} inline scripts`,
      );
    },
  );

  it("AC-24: the build stops when a script changes between the two passes", () => {
    const { status, stderr } = buildSite({
      pageData: "process.hrtime.bigint()",
    });

    expect(status).toBe(1);
    expect(stderr).toContain("The inline scripts changed");
  });

  it.each([
    ["the list of the first pass, empty", "[\"'self'\"]", "missing: 'sha256-"],
    [
      "'unsafe-inline'",
      "[\"'self'\", \"'unsafe-inline'\", ...scriptHashes]",
      "not expected: 'unsafe-inline'",
    ],
  ])(
    "AC-24: the build stops when the policy that ships has %s",
    (_, scriptSources, problem) => {
      const { status, stderr } = buildSite({ scriptSources });

      expect(status).toBe(1);
      expect(stderr).toContain(problem);
    },
  );

  it.each(Object.keys(PAGES))(
    "AC-23: the build stops when %s is not among the pages",
    (route) => {
      const pages = Object.fromEntries(
        Object.entries(PAGES).filter(([name]) => name !== route),
      );

      const notPrerendered = buildSite({ pages });
      expect(notPrerendered.status).toBe(1);
      expect(notPrerendered.stderr).toContain(`${route} is not a static page`);

      const withoutFile = buildSite({ lost: [route] });
      expect(withoutFile.status).toBe(1);
      expect(withoutFile.stderr).toContain(`No file found for ${route}`);
    },
  );

  it("spec 013, AC-4: the build names the address whose scripts change between the two passes", () => {
    const { status, stderr } = buildSite({
      pageData: 'route === "/pt" ? process.hrtime.bigint() : "text"',
    });

    expect(status).toBe(1);
    expect(stderr).toContain("The inline scripts changed");
    expect(stderr).toContain("/pt: {");
  });

  it("spec 013, AC-4: the build stops when the home page ships the list of the Portuguese one", () => {
    const { status, stderr } = buildSite({
      scriptSources:
        '["\'self\'", ...(source === "/" ? lists.byPage["/pt"] : scriptHashes)]',
    });

    expect(status).toBe(1);
    expect(stderr).toContain("The policy of / is wrong");
    expect(stderr).toContain("missing: 'sha256-");
    expect(stderr).toContain("not expected: 'sha256-");
  });

  it("spec 013, AC-4: the build stops when the policy of an address is too long", () => {
    const manyScripts = Array.from(
      { length: 200 },
      (_, index) =>
        `<script>self.__next_f.push([1,"${String(index)}"])</script>`,
    );
    const { status, stderr } = buildSite({
      pages: { ...PAGES, "/pt": PAGES["/pt"] + manyScripts.join("") },
    });

    expect(status).toBe(1);
    expect(stderr).toContain("The policy of /pt is wrong");
    expect(stderr).toContain("too long");
  });

  it("spec 013, AC-4: the build stops on header rules that no check covers", () => {
    const { status, stderr } = buildSite({
      extraRules: ["/drawings/:path*", "/about"],
    });

    expect(status).toBe(1);
    expect(stderr).toContain(
      "No check covers the header rule of /drawings/:path*, /about.",
    );
  });

  it("spec 013, AC-4: the build stops when the files of the build ship a list of hashes", () => {
    const { status, stderr } = buildSite({
      scriptSources:
        '["\'self\'", ...(source.startsWith("/_next/") ? lists.anyAddress : scriptHashes)]',
    });

    expect(status).toBe(1);
    expect(stderr).toContain("The policy of /_next/static/");
    expect(stderr).toContain("not expected: 'sha256-");
  });

  it("spec 013, AC-5: the build stops on a page nobody gave an address", () => {
    const { status, stderr } = buildSite({
      pages: { ...PAGES, "/en/about": PAGES["/en"] },
    });

    expect(status).toBe(1);
    expect(stderr).toContain(
      "/en/about has no address in scripts/built-pages.mjs.",
    );
  });

  it("spec 013, AC-5: the build stops on a page in the folder of the old error pages", () => {
    const { status, stderr } = buildSite({ pagesFolder: ["404", "500", "pt"] });

    expect(status).toBe(1);
    expect(stderr).toContain("/pt has no address in scripts/built-pages.mjs.");
  });

  it.each(["/[lang]/about", "/"])(
    "spec 013, AC-5: the build stops on %s when it is rendered on each visit",
    (route) => {
      const { status, stderr } = buildSite({ dynamicPages: [route] });

      expect(status).toBe(1);
      expect(stderr.trim()).toBe(`${route} is not a static page.`);
    },
  );

  it("spec 013, AC-7: the build prints how many scripts and characters each address has", () => {
    const { stdout } = buildSite();

    const lineOf = (address: string, scripts: number) =>
      `Content Security Policy of ${address}: ${String(scripts)} inline scripts, ${String(SCRIPT_SRC_LENGTH + scripts * HASH_LENGTH)} of 8000 characters.`;
    expect(stdout.trim().split("\n")).toEqual([
      lineOf("/", PAGE_SCRIPTS),
      lineOf("/pt", PAGE_SCRIPTS),
      lineOf("/roadmap", PAGE_SCRIPTS),
      lineOf("/pt/roadmap", PAGE_SCRIPTS),
      lineOf("/th", PAGE_SCRIPTS),
      lineOf("any other address", ERROR_SCRIPTS),
    ]);
  });

  it("AC-23: the build stops when a page is in the wrong language", () => {
    const { status, stderr } = buildSite({
      pages: { ...PAGES, "/pt": PAGES["/en"] },
    });

    expect(status).toBe(1);
    expect(stderr).toContain('/pt has no lang="pt-BR"');
  });
});
