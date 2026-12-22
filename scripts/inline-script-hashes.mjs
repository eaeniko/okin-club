import { createHash } from "node:crypto";

const SCRIPT_ELEMENTS = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const HAS_SOURCE = /\ssrc=/;

/**
 * The Content Security Policy hash of each script written inside the pages, once and in order.
 * @param {string[]} htmlPages
 * @returns {string[]}
 */
export function inlineScriptHashes(htmlPages) {
  const hashes = htmlPages
    .flatMap((html) => [...html.matchAll(SCRIPT_ELEMENTS)])
    .filter(([, attributes]) => !HAS_SOURCE.test(attributes ?? ""))
    .map(([, , code]) => createHash("sha256").update(code ?? "").digest("base64"))
    .map((digest) => `'sha256-${digest}'`);

  return [...new Set(hashes)].sort((first, second) => (first < second ? -1 : 1));
}

/**
 * What is different between the scripts the policy allows and the scripts of the final pages.
 * @param {string[]} allowedHashes
 * @param {string[]} publishedHashes
 */
export function compareScriptHashes(allowedHashes, publishedHashes) {
  return {
    notAllowed: publishedHashes.filter((hash) => !allowedHashes.includes(hash)),
    leftOver: allowedHashes.filter((hash) => !publishedHashes.includes(hash)),
  };
}
