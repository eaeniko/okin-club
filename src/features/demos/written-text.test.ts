import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanText, keepLines } from "./written-text";

const GREETING = "hello there";
const FAMILY = "👨‍👩‍👧";
const FLAG = "🇧🇷";
const THUMB = "👍🏽";
const ACCENT = "e\u0301";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cleanText", () => {
  it.each(["", "   ", "\n \t\n"])("AC-12: %j is empty", (typed) => {
    expect(cleanText(typed, 80)).toBe("");
  });

  it("AC-12: both ends are trimmed", () => {
    expect(cleanText(`  ${GREETING} \n`, 80)).toBe(GREETING);
  });

  it("AC-12: a run of blank lines becomes one, and a single line break stays", () => {
    expect(cleanText("one\n\n \n\r\ntwo\nthree\n\nfour", 80)).toBe(
      "one\n\ntwo\nthree\n\nfour",
    );
  });

  it("AC-12: a text at the limit stays whole, and one letter over is cut", () => {
    expect(cleanText("a".repeat(80), 80)).toHaveLength(80);
    expect(cleanText("a".repeat(81), 80)).toHaveLength(80);
  });

  it.each([FAMILY, FLAG, THUMB, ACCENT])(
    "AC-12: %s is never split at the cut",
    (symbol) => {
      const letters = "a".repeat(10);
      const limit = letters.length + symbol.length;

      expect(cleanText(`${letters}${symbol}`, limit)).toBe(
        `${letters}${symbol}`,
      );
      expect(cleanText(`${letters}${symbol}`, limit - 1)).toBe(letters);
    },
  );

  it("AC-12: no space is left at the end by the cut", () => {
    expect(cleanText(GREETING, 6)).toBe("hello");
  });

  it("AC-13: what looks like code stays as typed", () => {
    const typed = "<img src=x onerror=alert(1)> **hi** https://example.com";

    expect(cleanText(typed, 80)).toBe(typed);
  });

  it("AC-12: without Intl.Segmenter, a character is still never cut in half", () => {
    vi.stubGlobal("Intl", {});

    expect(cleanText("aa👍", 3)).toBe("aa");
    expect(cleanText("aa👍", 4)).toBe("aa👍");
  });
});

describe("keepLines", () => {
  it("spec 015, AC-17: every empty line between two stays, and only the ends are trimmed", () => {
    expect(keepLines(" \n one\r\n\r\n\n \n  two \n\n", 80)).toBe(
      "one\n\n\n \n  two",
    );
    expect(keepLines(" \n\t\n", 80)).toBe("");
  });

  it("spec 015: it is cut as the others, with no emoji split and no space left at the end", () => {
    expect(keepLines(`ab${FAMILY}`, 1 + FAMILY.length)).toBe("ab");
    expect(keepLines("ab\n\n\nc", 5)).toBe("ab");
  });
});
