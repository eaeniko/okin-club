// Builds the site twice. The first pass shows which inline scripts Next.js writes in the pages; the
// second one sends their hashes in the Content Security Policy of each address (next.config.ts reads the
// file below). Both passes share one build ID, because Next.js writes it in the pages.
// See specs/002-landing/research.md.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { PAGE_ADDRESSES, readBuiltPages } from "./built-pages.mjs";
import { compareScriptHashes, scriptHashesByAddress } from "./inline-script-hashes.mjs";
import {
  findPolicyProblems,
  findUncheckedRules,
  MAX_POLICY_LENGTH,
  readShippedPolicy,
} from "./shipped-policy.mjs";

const BUILD_FILE = ".site-build.json";
// Stands for every address that is not a page.
const OTHER_ADDRESS = "/no-such-page";
// Stands for every file of the build: none of them runs an inline script.
const STATIC_FILE_ADDRESS = "/_next/static/any-file.js";
const CHECKED_SOURCES = ["/:path*", ...PAGE_ADDRESSES, "/_next/static/:path*"];
const nextCommand = createRequire(import.meta.url).resolve("next/dist/bin/next");
const buildId = randomUUID();

function buildWith(scriptHashes) {
  writeFileSync(BUILD_FILE, JSON.stringify({ buildId, scriptHashes }));
  const { status } = spawnSync(process.execPath, [nextCommand, "build"], { stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);

  return scriptHashesByAddress(readBuiltPages(), PAGE_ADDRESSES);
}

const listAddresses = ({ anyAddress, byPage }) => [...Object.entries(byPage), [OTHER_ADDRESS, anyAddress]];

function checkSameScripts(allowed, published) {
  const allowedHashes = Object.fromEntries(listAddresses(allowed));
  for (const [address, pageHashes] of listAddresses(published)) {
    const { notAllowed, leftOver } = compareScriptHashes(allowedHashes[address], pageHashes);
    if (notAllowed.length > 0 || leftOver.length > 0)
      throw new Error(
        `The inline scripts changed between the two passes, so the browser would block them.\n${address}: ${JSON.stringify({ notAllowed, leftOver })}`,
      );
  }
}

function checkShippedPolicy(headerRules, address, expectedHashes) {
  const policy = readShippedPolicy(headerRules, address);
  const problems = findPolicyProblems(policy, expectedHashes);
  if (problems.length > 0) throw new Error(`The policy of ${address} is wrong:\n${problems.join("\n")}`);
  return { address, scripts: expectedHashes.length, characters: policy.length };
}

function checkShippedPolicies(published) {
  const { headers } = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
  const uncheckedRules = findUncheckedRules(headers, CHECKED_SOURCES);
  if (uncheckedRules.length > 0)
    throw new Error(
      `No check covers the header rule of ${uncheckedRules.join(", ")}. Check what it sends in scripts/build-site.mjs before adding it to CHECKED_SOURCES.`,
    );

  checkShippedPolicy(headers, STATIC_FILE_ADDRESS, []);
  return listAddresses(published).map(([address, pageHashes]) =>
    checkShippedPolicy(headers, address, pageHashes),
  );
}

try {
  const allowed = buildWith(scriptHashesByAddress([], PAGE_ADDRESSES));
  const published = buildWith(allowed);
  checkSameScripts(allowed, published);
  for (const { address, scripts, characters } of checkShippedPolicies(published)) {
    const label = address === OTHER_ADDRESS ? "any other address" : address;
    const size = `${scripts} inline scripts, ${characters} of ${MAX_POLICY_LENGTH} characters`;
    console.log(`Content Security Policy of ${label}: ${size}.`);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
