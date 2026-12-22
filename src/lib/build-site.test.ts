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
const PAGES = {
  "/en": '<html lang="en">',
  "/pt": '<html lang="pt-BR">',
  "/en/roadmap": '<html lang="en">',
  "/pt/roadmap": '<html lang="pt-BR">',
  "/_not-found": "<html>",
};
// Where `next build` writes a page: by itself, and when the host sets NEXT_ADAPTER_PATH (Vercel).
const LAYOUTS = { plain: "app", adapter: "route-cache/APP_PAGE/0a1b/$" };

type FakeBuild = Readonly<{
  layout?: keyof typeof LAYOUTS;
  // Code of the fake: what the page data and the policy are.
  pageData?: string;
  scriptSources?: string;
  pages?: Record<string, string>;
  // Prerendered pages with no file on the disk.
  lost?: string[];
}>;

let site = "";

// Runs the real script in a folder of its own, where "next build" only writes the files it reads.
function buildSite({
  layout = "plain",
  pageData = '"text"',
  scriptSources = "[\"'self'\", ...scriptHashes]",
  pages = PAGES,
  lost = [],
}: FakeBuild = {}) {
  writeFileSync(
    path.join(site, NEXT_COMMAND),
    `const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
     const { scriptHashes } = JSON.parse(readFileSync(".site-build.json", "utf8"));
     const folder = ".next/server/${LAYOUTS[layout]}";
     for (const language of ["en", "pt"]) mkdirSync(folder + "/" + language, { recursive: true });
     const pages = ${JSON.stringify(pages)};
     const script = "<script>self.__next_f.push(" + JSON.stringify([1, String(${pageData})]) + ")</script>";
     for (const [route, html] of Object.entries(pages))
       if (!${JSON.stringify(lost)}.includes(route))
         writeFileSync(folder + route + ".html", html + script);
     const routes = Object.fromEntries(Object.keys(pages).map((route) => [route, { dataRoute: route + ".rsc" }]));
     routes["/robots.txt"] = { dataRoute: null };
     writeFileSync(".next/prerender-manifest.json", JSON.stringify({ routes }));
     const value = "script-src " + ${scriptSources}.join(" ");
     const headers = [{ source: "/:path*", headers: [{ key: "Content-Security-Policy", value }] }];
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
      expect(stdout).toContain("1 inline scripts allowed by hash");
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

  it("AC-23: the build stops when a page is in the wrong language", () => {
    const { status, stderr } = buildSite({
      pages: { ...PAGES, "/pt": PAGES["/en"] },
    });

    expect(status).toBe(1);
    expect(stderr).toContain('/pt has no lang="pt-BR"');
  });
});
