import { compareScriptHashes } from "./inline-script-hashes.mjs";

// For the policy of one address; the build prints the size of each. Next.js cuts the data of a page into
// scripts of about 4 KB, so the list grows with the text of the page. Many servers and proxies refuse a
// header over 8 KB: past the ceiling, shorten the list instead of raising the number.
export const MAX_POLICY_LENGTH = 8000;
const ANY_PATH = "/:path*";
const PLAIN_PATH = /^\/[\w/-]*$/;
const POLICY_HEADER = "content-security-policy";

/**
 * Next.js ignores letter case here. next.config.ts writes only "<folder>/:path*" and exact addresses. Any
 * other form throws, because guessing which addresses it covers could approve the wrong policy. In the
 * build, findUncheckedRules stops it before this.
 * @param {string} source
 * @param {string} address
 */
function coversAddress(source, address) {
  if (PLAIN_PATH.test(source)) return address.toLowerCase() === source.toLowerCase();

  const folder = source.slice(0, -ANY_PATH.length);
  if (!source.endsWith(ANY_PATH) || (folder !== "" && !PLAIN_PATH.test(folder)))
    throw new Error(`Header rule with an address this check does not know: ${source}`);
  return `${address.toLowerCase()}/`.startsWith(`${folder.toLowerCase()}/`);
}

/**
 * The policy an address gets, by the rules of .next/routes-manifest.json. As in Next.js, the letter case
 * does not matter and the last rule that matches wins.
 * @param {{ source: string, headers: { key: string, value: string }[] }[]} headerRules
 * @param {string} address
 * @returns {string | undefined}
 */
export function readShippedPolicy(headerRules, address) {
  return headerRules
    .filter(({ source }) => coversAddress(source, address))
    .flatMap(({ headers }) => headers)
    .findLast(({ key }) => key.toLowerCase() === POLICY_HEADER)?.value;
}

/**
 * The source of each header rule that no check of the build covers. A rule with a condition (has or
 * missing) is one of them: readShippedPolicy takes it as if it always matched.
 * @param {{ source: string, has?: unknown, missing?: unknown }[]} headerRules
 * @param {string[]} checkedSources
 * @returns {string[]}
 */
export function findUncheckedRules(headerRules, checkedSources) {
  return headerRules
    .filter(({ source, has, missing }) => !checkedSources.includes(source) || has || missing)
    .map(({ source }) => source);
}

/**
 * What stops the policy from allowing the scripts of the final pages, and nothing else.
 * @param {string | undefined} policy
 * @param {string[]} pageHashes
 * @returns {string[]}
 */
export function findPolicyProblems(policy, pageHashes) {
  if (!policy) return ["no Content-Security-Policy"];

  const directives = policy.split(";").map((directive) => directive.trim().split(/\s+/));
  const scriptSources = directives.find(([name]) => name === "script-src")?.slice(1);
  if (!scriptSources) return ["no script-src"];

  const { notAllowed, leftOver } = compareScriptHashes(scriptSources, ["'self'", ...pageHashes]);
  // script-src-elem and script-src-attr would take the place of script-src.
  const overrides = directives.map(([name]) => name).filter((name) => name.startsWith("script-src-"));
  const problems = [
    ...notAllowed.map((source) => `missing: ${source}`),
    ...[...leftOver, ...overrides].map((source) => `not expected: ${source}`),
  ];
  if (policy.length > MAX_POLICY_LENGTH)
    problems.push(`too long: ${policy.length} characters, and the ceiling is ${MAX_POLICY_LENGTH}`);
  return problems;
}
