import { describe, expect, it } from "vitest";
import { foldText } from "./fold-text";

describe("foldText", () => {
  it.each([
    ["  DÚNA ", "duna"],
    ["Inglês   do  dia", "ingles do dia"],
    ["Zelda: Hyrule", "zelda hyrule"],
    ["   ", ""],
    ["🎮", ""],
  ])("AC-11: %j becomes %j", (text, folded) => {
    expect(foldText(text)).toBe(folded);
  });
});
