import { describe, expect, it } from "vitest";
import { REACTION_LIVES_MS } from "./reaction-kinds";
import { createReactionRate } from "./reaction-rate";

const START = 5000;

describe("createReactionRate", () => {
  it("AC-18: the fourth reaction inside one second is not drawn", () => {
    const allowsDrawing = createReactionRate();

    expect(
      [0, 300, 600, 999].map((time) => allowsDrawing(START + time)),
    ).toEqual([true, true, true, false]);
  });

  it("AC-18: the ones that were not drawn do not count", () => {
    const allowsDrawing = createReactionRate();
    for (const time of [0, 100, 200, 300, 900]) allowsDrawing(START + time);

    expect(allowsDrawing(START + 1000)).toBe(true);
    expect(allowsDrawing(START + 1050)).toBe(false);
    expect(allowsDrawing(START + 1100)).toBe(true);
  });
});

describe("REACTION_LIVES_MS", () => {
  it("spec 011, AC-5: each kind lasts as long as the owner approved", () => {
    expect(REACTION_LIVES_MS).toEqual({
      complete: 1000,
      unlock: 1450,
      save: 650,
      next: 900,
      undo: 900,
      land: 900,
    });
  });
});
