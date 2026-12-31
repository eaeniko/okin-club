import { describe, expect, it } from "vitest";
import { APP_IDS } from "@/lib/app-ids";
import { readTexts } from "../../../tests/read-texts";
import englishTexts from "../[lang]/dictionaries/en.json";
import { SHARED_KEYS, THAI_TEXTS } from "./thai-texts";

const pathsOf = (value: unknown) => readTexts(value).map(([path]) => path);
const pick = (texts: object) =>
  Object.fromEntries(
    SHARED_KEYS.map((key) => [key, texts[key as keyof typeof texts]]),
  );

describe("THAI_TEXTS", () => {
  it("AC-9: has the same keys as the English texts it translates", () => {
    expect(pathsOf(pick(THAI_TEXTS))).toEqual(pathsOf(pick(englishTexts)));
  });

  it("AC-9: has the words of every app", () => {
    expect(Object.keys(THAI_TEXTS.products)).toEqual([...APP_IDS]);
  });

  it("AC-9: every text is there and has Thai letters", () => {
    // The names of the modes, of X and of the apps stand inside Thai sentences: every text has some Thai.
    for (const [path, text] of readTexts(THAI_TEXTS))
      expect(text, path).toEqual(expect.stringMatching(/[\u0E01-\u0E5B]/));
  });

  it("AC-9: keeps the places of the names", () => {
    const thaiTexts = new Map(readTexts(THAI_TEXTS));

    for (const [path, text] of readTexts(pick(englishTexts)))
      for (const place of String(text).match(/\{\w+\}/g) ?? [])
        expect(String(thaiTexts.get(path)), path).toContain(place);
  });
});
