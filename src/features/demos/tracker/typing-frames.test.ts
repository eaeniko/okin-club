import { describe, expect, it } from "vitest";
import { typingFrames } from "./typing-frames";

describe("typingFrames", () => {
  it("AC-12: writes each word letter by letter and rests on the whole word", () => {
    const frames = typingFrames(["Oki", "Ab"]);

    expect(frames.map(({ text }) => text)).toEqual([
      "O",
      "Ok",
      "Oki",
      "A",
      "Ab",
    ]);
    const [letter, , word] = frames;
    expect(word?.holdMs).toBeGreaterThan((letter?.holdMs ?? 0) * 5);
  });
});
