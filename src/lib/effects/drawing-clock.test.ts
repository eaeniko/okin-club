import { describe, expect, it } from "vitest";
import { createDrawingClock } from "./drawing-clock";

const SECOND_MS = 1000;
const START_MS = 5000;

function countDrawings(framesPerSecond: number) {
  const clock = createDrawingClock();
  return Array.from({ length: framesPerSecond }, (_, frame) =>
    clock.isDue(START_MS + (frame * SECOND_MS) / framesPerSecond),
  ).filter(Boolean).length;
}

describe("createDrawingClock", () => {
  it.each([60, 90, 120, 144])(
    "spec 003, AC-2: on a screen of %i frames a second it draws 24 times",
    (framesPerSecond) => {
      expect(countDrawings(framesPerSecond)).toBe(24);
    },
  );

  it("spec 003, AC-2: after a pause it does not draw all the missed ones", () => {
    const clock = createDrawingClock();
    clock.isDue(START_MS);

    expect(clock.isDue(START_MS + SECOND_MS)).toBe(true);
    expect(clock.isDue(START_MS + SECOND_MS + 1)).toBe(false);
  });

  it("AC-15: the answer to a new click is drawn at once", () => {
    const clock = createDrawingClock();
    clock.isDue(START_MS);
    expect(clock.isDue(START_MS + 1)).toBe(false);

    clock.reset();

    expect(clock.isDue(START_MS + 1)).toBe(true);
  });
});
