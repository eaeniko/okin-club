// Builds the site twice. The first pass shows which inline scripts Next.js writes in the pages; the
// second one sends their hashes in the Content Security Policy (next.config.ts reads the file below).
// Both passes share one build ID, because Next.js writes it in the pages. See specs/002-landing/research.md.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { readBuiltPages } from "./built-pages.mjs";
import { compareScriptHashes, inlineScriptHashes } from "./inline-script-hashes.mjs";
import { findPolicyProblems, readShippedPolicy } from "./shipped-policy.mjs";

const BUILD_FILE = ".site-build.json";
// Every page, and any address that gets the 404.
const ADDRESSES = ["/", "/pt", "/roadmap", "/pt/roadmap", "/no-such-page"];
const nextCommand = createRequire(import.meta.url).resolve("next/dist/bin/next");
const buildId = randomUUID();

function buildWith(scriptHashes) {
  writeFileSync(BUILD_FILE, JSON.stringify({ buildId, scriptHashes }));
  const { status } = spawnSync(process.execPath, [nextCommand, "build"], { stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);

  return inlineScriptHashes(readBuiltPages());
}

function checkShippedPolicy(pageHashes) {
  const { headers } = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
  for (const address of ADDRESSES) {
    const problems = findPolicyProblems(readShippedPolicy(headers, address), pageHashes);
    if (problems.length > 0)
      throw new Error(`The policy of ${address} is wrong:\n${problems.join("\n")}`);
  }
}

try {
  const allowedHashes = buildWith([]);
  const pageHashes = buildWith(allowedHashes);
  const { notAllowed, leftOver } = compareScriptHashes(allowedHashes, pageHashes);
  if (notAllowed.length > 0 || leftOver.length > 0)
    throw new Error(
      `The inline scripts changed between the two passes, so the browser would block them.\n${JSON.stringify({ notAllowed, leftOver })}`,
    );
  checkShippedPolicy(pageHashes);
  console.log(`Content Security Policy: ${pageHashes.length} inline scripts allowed by hash.`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
