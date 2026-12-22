import { describe, expect, it } from "vitest";
import { EYE_REACH, eyeOffset } from "./eye-offset";

const CENTER = { x: 100, y: 100 };

describe("eyeOffset", () => {
  it("looks straight ahead when the mouse is on the Oki's own face", () => {
    expect(eyeOffset(CENTER, CENTER)).toEqual({ x: 0, y: 0 });
  });

  it.each([
    { side: "left", pointer: { x: -900, y: 100 }, x: -EYE_REACH, y: 0 },
    { side: "right", pointer: { x: 1100, y: 100 }, x: EYE_REACH, y: 0 },
    { side: "top", pointer: { x: 100, y: -900 }, x: 0, y: -EYE_REACH },
    { side: "bottom", pointer: { x: 100, y: 1100 }, x: 0, y: EYE_REACH },
  ])("looks to the $side, up to its reach", ({ pointer, x, y }) => {
    const offset = eyeOffset(pointer, CENTER);

    expect(offset.x).toBeCloseTo(x);
    expect(offset.y).toBeCloseTo(y);
  });

  it("never goes past its reach on a diagonal, and moves less when the mouse is near", () => {
    const far = eyeOffset({ x: 900, y: 700 }, CENTER);
    const near = eyeOffset({ x: 108, y: 106 }, CENTER);

    expect(Math.hypot(far.x, far.y)).toBeCloseTo(EYE_REACH);
    expect(Math.hypot(near.x, near.y)).toBeLessThan(EYE_REACH / 2);
    expect(near.x).toBeGreaterThan(0);
  });
});
