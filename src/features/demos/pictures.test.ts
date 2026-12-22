import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TITLE_PICTURES } from "./tracker/title-pictures";
import { CATALOG } from "./tracker/tracker-state";

const FILES = globSync("src/features/**/*.{webp,avif,jpg,jpeg,png}");
const RECORDED = readFileSync("ASSETS.md", "utf8").split("\n");
const PICTURE_LIMIT_KB = 45;
const BYTES_IN_KB = 1024;

describe("the pictures of the demos", () => {
  it.each(FILES)(
    "spec 003, AC-12: %s is in ASSETS.md, with its page and the CC0 license",
    (file) => {
      const line = RECORDED.find((text) => text.includes(`\`${file}\``));
      expect(line).toContain("](https://");
      const [, , , author, license] = (line ?? "").split("|");
      expect(author?.trim()).toBeTruthy();
      expect(license?.trim()).toBe("CC0 1.0");
    },
  );

  it.each(FILES)("AC-13: %s is light", (file) => {
    expect(readFileSync(file).byteLength / BYTES_IN_KB).toBeLessThan(
      PICTURE_LIMIT_KB,
    );
  });

  it("spec 003, AC-11: every title has a picture of its own", () => {
    const pictures = CATALOG.map(({ id }) => TITLE_PICTURES[id]);
    expect(pictures).not.toContain(undefined);
    expect(new Set(pictures).size).toBe(CATALOG.length);
  });
});
