import { describe, expect, it } from "vitest";
import { getProducts } from "./products";

describe("getProducts", () => {
  it("AC-2: gives each text in the language asked for", () => {
    expect(getProducts("en")[3]).toEqual({
      id: "forum",
      name: "Forum",
      state: "in-development",
      sentence: "The Okin community's forum.",
      audience: "people who want to talk with others who gamify their lives",
    });
    expect(getProducts("pt")[3]?.sentence).toBe("O fórum da comunidade Okin.");
  });
});
