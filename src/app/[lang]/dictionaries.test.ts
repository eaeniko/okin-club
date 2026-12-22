import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/locales";
import { getDictionary, hasLocale } from "./dictionaries";

// Every text with the path to it ("effects.label"), so a list with one entry less is a difference too.
function readTexts(value: unknown, path = ""): [string, unknown][] {
  if (typeof value !== "object" || value === null) return [[path, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    readTexts(child, path === "" ? key : `${path}.${key}`),
  );
}

describe("dictionaries", () => {
  it.each(LOCALES)(
    "AC-1: %s has the same keys as the English one",
    async (locale) => {
      const english = await getDictionary("en");
      const dictionary = await getDictionary(locale);

      expect(readTexts(dictionary).map(([path]) => path)).toEqual(
        readTexts(english).map(([path]) => path),
      );
    },
  );

  it.each(LOCALES)("AC-1: %s has no empty text", async (locale) => {
    const texts = readTexts(await getDictionary(locale));

    expect(texts.length).toBeGreaterThan(0);
    for (const [path, text] of texts)
      expect(text, path).toEqual(expect.stringMatching(/\S/));
  });
});

describe("hasLocale", () => {
  it.each(LOCALES)("accepts %s", (locale) => {
    expect(hasLocale(locale)).toBe(true);
  });

  it.each(["xx", "pt-BR", "PT", "", "toString"])("refuses %j", (value) => {
    expect(hasLocale(value)).toBe(false);
  });
});
