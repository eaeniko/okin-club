import { createHash } from "node:crypto";

const SCRIPT_ELEMENTS = /<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi;
const HAS_SOURCE = /\ssrc=/i;
const SHOWN_CHARACTERS = 80;

// The only inline scripts Next.js 16 writes in a static page: the start of the queue, and two calls that
// carry nothing but data. An update that changes them stops the build, and someone looks at the new ones.
const QUEUE_START = "(self.__next_f=self.__next_f||[]).push([0])";
const DATA_CALLS = [
  { attributes: "", start: "self.__next_f.push(", end: ")" },
  {
    attributes: ' id="_R_"',
    start: '(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push(',
    end: ");",
  },
];

/** @param {string} text */
function isJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    // Not JSON is the answer, not a failure: it may be code.
    return false;
  }
}

/**
 * @param {string} attributes
 * @param {string} code
 */
function isWrittenByNext(attributes, code) {
  if (attributes === "" && code === QUEUE_START) return true;
  return DATA_CALLS.some(
    (call) =>
      attributes === call.attributes &&
      code.startsWith(call.start) &&
      code.endsWith(call.end) &&
      isJson(code.slice(call.start.length, -call.end.length)),
  );
}

/**
 * The Content Security Policy hash of each script written inside the pages, once and in order.
 * Throws on a script that Next.js does not write: approving whatever is there would protect nothing.
 * @param {{ name: string, html: string }[]} pages
 * @returns {string[]}
 */
export function inlineScriptHashes(pages) {
  const hashes = new Set();
  for (const { name, html } of pages) {
    for (const [, attributes = "", code = ""] of html.matchAll(SCRIPT_ELEMENTS)) {
      if (HAS_SOURCE.test(attributes)) continue;
      if (!isWrittenByNext(attributes, code))
        throw new Error(`Unknown inline script in ${name}: ${code.slice(0, SHOWN_CHARACTERS)}`);
      hashes.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
    }
  }
  return [...hashes].sort((first, second) => (first < second ? -1 : 1));
}

/**
 * The hashes each address needs. The scripts of the error pages (a null address) are in every list,
 * because an error can answer at any address.
 * @param {{ name: string, html: string, address: string | null }[]} pages
 * @param {string[]} addresses
 * @returns {{ anyAddress: string[], byPage: Record<string, string[]> }}
 */
export function scriptHashesByAddress(pages, addresses) {
  const hashesFor = (/** @type {string | null} */ wanted) =>
    inlineScriptHashes(pages.filter(({ address }) => address === null || address === wanted));

  return {
    anyAddress: hashesFor(null),
    byPage: Object.fromEntries(addresses.map((address) => [address, hashesFor(address)])),
  };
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
