import { describe, expect, it } from "vitest";
import {
  compareScriptHashes,
  inlineScriptHashes,
  scriptHashesByAddress,
} from "../../scripts/inline-script-hashes.mjs";

const PAGE_NAME = "server/app/en.html";
const QUEUE_START = "(self.__next_f=self.__next_f||[]).push([0])";
const QUEUE_START_HASH =
  "'sha256-OBTN3RiyCV4Bq7dFqZ5a2pAXjnCcCYeTJMO2I/LYKeo='";
const PAGE_DATA = String.raw`self.__next_f.push([1,"0:{\"P\":null}\n"])`;
const LOADER_START =
  '(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push({"otherChunks":["static/chunks/a.js"],"runtimeModuleIds":[1967]});';

function page(...scripts: string[]) {
  return { name: PAGE_NAME, html: scripts.join("") };
}

function inline(code: string, attributes = "") {
  return `<script${attributes}>${code}</script>`;
}

describe("inlineScriptHashes", () => {
  it("AC-23: hashes the exact text of an inline script, in quotes", () => {
    expect(inlineScriptHashes([page(inline(QUEUE_START))])).toEqual([
      QUEUE_START_HASH,
    ]);
  });

  it("AC-23: accepts the three shapes Next.js writes, and lists a script shared by two pages once", () => {
    const hashes = inlineScriptHashes([
      page(
        inline(LOADER_START, ' id="_R_"'),
        inline(QUEUE_START),
        inline(PAGE_DATA),
      ),
      page(inline(QUEUE_START)),
    ]);

    expect(hashes).toHaveLength(3);
    expect(hashes).toContain(QUEUE_START_HASH);
  });

  it.each([
    "<SCRIPT>steal()</SCRIPT>",
    "<script>steal()</script >",
    "<script>steal()</script\n x>",
  ])("AC-23: sees the script whatever the way it is written: %j", (script) => {
    expect(() => inlineScriptHashes([page(script)])).toThrow(PAGE_NAME);
  });

  it("AC-23: leaves out a script that comes from a file", () => {
    expect(
      inlineScriptHashes([page('<script src="/a.js" async=""></script>')]),
    ).toEqual([]);
  });

  it.each([
    ["a script of our own", inline("alert(1)")],
    ["an empty script", inline("")],
    ["code after the page data", inline(`${PAGE_DATA};alert(1)`)],
    [
      "code after the page data that ends like it",
      inline(`${PAGE_DATA};alert([1])`),
    ],
    ["a call inside the page data", inline("self.__next_f.push([alert(1)])")],
    ["code before the page data", inline(`alert(1);${PAGE_DATA}`)],
    ["code after the start of the queue", inline(`${QUEUE_START};alert(1)`)],
    [
      "code after the start of the loader",
      inline(`${LOADER_START}alert(1);`, ' id="_R_"'),
    ],
    [
      "a call inside the start of the loader",
      inline(LOADER_START.replace("[1967]", "alert(1)"), ' id="_R_"'),
    ],
    ["the start of the loader without its id", inline(LOADER_START)],
    ["any other code under the id", inline("alert(1)", ' id="_R_"')],
    ["page data with an attribute", inline(PAGE_DATA, ' type="module"')],
  ])("AC-23: refuses %s", (_, script) => {
    expect(() => inlineScriptHashes([page(script)])).toThrow(PAGE_NAME);
  });

  it("AC-23: the refusal names the page and shows only the start of the script", () => {
    const code = `alert("${"a".repeat(200)}")`;

    expect(() => inlineScriptHashes([page(inline(code))])).toThrow(
      new Error(`Unknown inline script in ${PAGE_NAME}: ${code.slice(0, 80)}`),
    );
  });
});

describe("scriptHashesByAddress", () => {
  const [homeData, roadmapData, errorData] = ["home", "roadmap", "error"].map(
    (text) => inline(`self.__next_f.push([1,"${text}"])`),
  ) as [string, string, string];
  const pages = [
    { ...page(inline(QUEUE_START), homeData), address: "/" },
    { ...page(inline(QUEUE_START), roadmapData), address: "/roadmap" },
    { ...page(inline(QUEUE_START), errorData), address: null },
  ];
  const lists = scriptHashesByAddress(pages, ["/", "/roadmap", "/pt"]);

  it("spec 013, AC-1: a page has its own scripts and the error page's, once and in order, never another page's", () => {
    expect(lists.byPage["/"]).toEqual(
      inlineScriptHashes([page(inline(QUEUE_START), homeData, errorData)]),
    );
    expect(lists.byPage["/roadmap"]).toEqual(
      inlineScriptHashes([page(inline(QUEUE_START), roadmapData, errorData)]),
    );
  });

  it("spec 013, AC-2: any other address has only the error page's scripts", () => {
    expect(lists.anyAddress).toEqual(
      inlineScriptHashes([page(inline(QUEUE_START), errorData)]),
    );
  });

  it("spec 013, AC-1: an address with no page is listed with only the error page's scripts", () => {
    expect(Object.keys(lists.byPage)).toEqual(["/", "/roadmap", "/pt"]);
    expect(lists.byPage["/pt"]).toEqual(lists.anyAddress);
  });
});

describe("compareScriptHashes", () => {
  const [first, second] = ["'sha256-first='", "'sha256-second='"];

  it("AC-24: finds no difference between equal lists, whatever the order", () => {
    expect(compareScriptHashes([first, second], [second, first])).toEqual({
      notAllowed: [],
      leftOver: [],
    });
  });

  it("AC-24: names a script of the pages that the policy does not allow", () => {
    expect(compareScriptHashes([first], [first, second])).toEqual({
      notAllowed: [second],
      leftOver: [],
    });
  });

  it("AC-24: names an allowed script that is in no page", () => {
    expect(compareScriptHashes([first, second], [first])).toEqual({
      notAllowed: [],
      leftOver: [second],
    });
  });
});
