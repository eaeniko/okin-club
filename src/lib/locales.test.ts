import { describe, expect, it } from "vitest";
import { languageAlternates, languageChoices } from "./locales";

describe("languageChoices", () => {
  it("AC-3, AC-4: from a landing, leads to the three landings", () => {
    const choices = languageChoices("home");

    expect(choices.map(({ name, path }) => [name, path])).toEqual([
      ["English", "/"],
      ["Português", "/pt"],
      ["ไทย", "/th"],
    ]);
    expect(choices.filter(({ isOnlyHome }) => isOnlyHome)).toEqual([]);
  });

  it("AC-4: from a roadmap, only Thai leads to a landing, and says so", () => {
    expect(
      languageChoices("roadmap").map(({ path, isOnlyHome }) => [
        path,
        isOnlyHome,
      ]),
    ).toEqual([
      ["/roadmap", false],
      ["/pt/roadmap", false],
      ["/th", true],
    ]);
  });

  it("AC-3: carries the tag of each language", () => {
    expect(
      languageChoices("home").map(({ language, tag }) => [language, tag]),
    ).toEqual([
      ["en", "en"],
      ["pt", "pt-BR"],
      ["th", "th"],
    ]);
  });
});

describe("languageAlternates", () => {
  it("AC-11: only the landings name the Thai page", () => {
    expect(Object.keys(languageAlternates("home"))).toEqual([
      "en",
      "pt-BR",
      "th",
      "x-default",
    ]);
    expect(Object.keys(languageAlternates("roadmap"))).toEqual([
      "en",
      "pt-BR",
      "x-default",
    ]);
  });
});
