// Builds the site twice. The first pass shows which inline scripts Next.js writes in the pages; the
// second one sends their hashes in the Content Security Policy (next.config.ts reads the file below).
// Both passes share one build ID, because Next.js writes it in the pages. See specs/002-landing/research.md.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { inlineScriptHashes } from "./inline-script-hashes.mjs";

const BUILD_FILE = ".site-build.json";
const PAGES = ".next/server/app/**/*.html";
const nextCommand = createRequire(import.meta.url).resolve("next/dist/bin/next");
const buildId = randomUUID();

function buildWith(scriptHashes) {
  writeFileSync(BUILD_FILE, JSON.stringify({ buildId, scriptHashes }));
  const { status } = spawnSync(process.execPath, [nextCommand, "build"], { stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);

  const pages = globSync(PAGES);
  if (pages.length === 0) {
    console.error(`No page found in ${PAGES}: the policy cannot be written.`);
    process.exit(1);
  }
  return inlineScriptHashes(pages.map((page) => readFileSync(page, "utf8")));
}

const allowedHashes = buildWith([]);
const publishedHashes = buildWith(allowedHashes);

const notAllowed = publishedHashes.filter((hash) => !allowedHashes.includes(hash));
const leftOver = allowedHashes.filter((hash) => !publishedHashes.includes(hash));
if (notAllowed.length > 0 || leftOver.length > 0) {
  console.error("The inline scripts changed between the two passes, so the browser would block them.");
  console.error({ notAllowed, leftOver });
  process.exit(1);
}
console.log(`Content Security Policy: ${allowedHashes.length} inline scripts allowed by hash.`);
