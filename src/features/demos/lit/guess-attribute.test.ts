import { describe, expect, it } from "vitest";
import { guessAttribute } from "./guess-attribute";

describe("guessAttribute", () => {
  it.each([
    ["Estudar inglês", "intelligence"],
    ["Study English", "intelligence"],
    ["Correr 3 km", "vigor"],
    ["Run 3 km", "vigor"],
    ["Ir à academia", "strength"],
    ["Lift weights", "strength"],
    ["Pagar a conta de luz", "focus"],
    ["Tidy the desk", "focus"],
    // The name an offer of the assistant had, and the one it has.
    ["Pay the internet", "focus"],
    ["Pay the internet bill", "focus"],
  ])("AC-11: %j → %s", (text, attribute) => {
    expect(guessAttribute(text)).toBe(attribute);
  });

  it.each(["BEBER ÁGUA", "beber agua", "Água!", "  ÁguA  "])(
    "AC-11: accents, capitals and signs do not matter in %j",
    (text) => {
      expect(guessAttribute(text)).toBe("vigor");
    },
  );

  it.each(["Call grandma", "🎮", "", "<b>oi</b>"])(
    "AC-11: with no clue, %j goes to Focus",
    (text) => {
      expect(guessAttribute(text)).toBe("focus");
    },
  );

  it("AC-11: a clue counts only at the start of a word", () => {
    expect(guessAttribute("Call the bread shop")).toBe("focus");
  });

  it("AC-11: with two clues, the first word decides", () => {
    expect(guessAttribute("Read about running")).toBe("intelligence");
  });
});
