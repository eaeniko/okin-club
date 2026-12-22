import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const SCRIPTS = ["build-site.mjs", "inline-script-hashes.mjs"];
const NEXT_COMMAND = "node_modules/next/dist/bin/next";

let site = "";

// Runs the real script in a folder of its own, where "next build" only writes one page.
function buildSite(inlineScript: string) {
  writeFileSync(
    path.join(site, NEXT_COMMAND),
    `const { mkdirSync, writeFileSync } = require("node:fs");
     const pages = ".next/server/app";
     mkdirSync(pages, { recursive: true });
     writeFileSync(pages + "/en.html", "<script>" + ${inlineScript} + "</script>");`,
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
  it("AC-24: the build passes when both passes write the same scripts", () => {
    const { status, stdout } = buildSite('"start()"');

    expect(status).toBe(0);
    expect(stdout).toContain("1 inline scripts allowed by hash");
  });

  it("AC-24: the build stops when a script changes between the two passes", () => {
    const { status, stderr } = buildSite("process.hrtime.bigint()");

    expect(status).toBe(1);
    expect(stderr).toContain("The inline scripts changed");
  });
});
