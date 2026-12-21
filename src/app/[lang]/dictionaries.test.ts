import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/locales";
import { getDictionary, hasLocale } from "./dictionaries";

describe("dictionaries", () => {
  it.each(LOCALES)(
    "AC-7: %s has the same keys as the English one",
    async (locale) => {
      const english = await getDictionary("en");
      const dictionary = await getDictionary(locale);

      expect(new Set(Object.keys(dictionary))).toEqual(
        new Set(Object.keys(english)),
      );
    },
  );

  it.each(LOCALES)("AC-7: %s has no empty text", async (locale) => {
    const texts = Object.values(await getDictionary(locale));

    expect(texts.length).toBeGreaterThan(0);
    expect(texts.filter((text) => text.trim() === "")).toEqual([]);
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
