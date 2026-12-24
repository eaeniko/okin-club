import { describe, expect, it, test } from "vitest";
import { controlFrames, FLASH_MS } from "./control-motion";
import { REACTION_LIVES_MS, type ReactionKind } from "./reaction-kinds";

const KINDS = Object.keys(REACTION_LIVES_MS) as ReactionKind[];
const MOVING_KINDS = KINDS.filter((kind) => kind !== "land");
const FLASHING_KINDS: ReactionKind[] = ["complete", "unlock"];
const LONGEST_FLASH_MS = 150;
const BUTTON = { width: 100, height: 48, right: 600 };
// As the owner approved them, in degrees.
const FIRST_LEANS = [
  { kind: "save", lean: -5, width: 1.07, height: 1.084 },
  { kind: "complete", lean: -13, width: 1.15, height: 1.18 },
  { kind: "unlock", lean: -20, width: 1.26, height: 1.312 },
  { kind: "undo", lean: 9, width: 0.9, height: 0.88 },
  { kind: "next", lean: -22, width: 1.05, height: 1.06 },
] as const;

const FRAME =
  /^translateX\(([-\d.]+)px\) skewX\(([-\d.]+)deg\) scale\(([-\d.]+), ([-\d.]+)\)$/;

// The numbers of every frame but the last one, which has no movement.
function readFrames(kind: ReactionKind, room = BUTTON) {
  return controlFrames(kind, room)
    .slice(0, -1)
    .map(({ transform }) => {
      const parts = FRAME.exec(String(transform));
      if (!parts) throw new Error(`Not a frame: ${String(transform)}`);
      const [, run = NaN, lean = NaN, width = NaN, height = NaN] =
        parts.map(Number);
      return { run, lean, width, height };
    });
}

describe("controlFrames", () => {
  test.each(MOVING_KINDS)(
    "spec 011, AC-3: %s ends with the control straight and in its place",
    (kind) => {
      expect(controlFrames(kind, BUTTON).at(-1)).toEqual({ transform: "none" });
    },
  );

  test.each(FIRST_LEANS)(
    "spec 011, AC-3: $kind starts with the lean and the size of its hit",
    ({ kind, lean, width, height }) => {
      const [first] = readFrames(kind);

      expect(first?.lean).toBeCloseTo(lean);
      expect(first?.width).toBeCloseTo(width);
      expect(first?.height).toBeCloseTo(height);
    },
  );

  it("spec 011, AC-3: the spring takes the control past its place, to the other side", () => {
    const frames = readFrames("complete");

    expect(Math.max(...frames.map(({ lean }) => lean))).toBeGreaterThan(1);
    expect(Math.min(...frames.map(({ width }) => width))).toBeLessThan(0.99);
  });

  it("spec 011, AC-3: only the next step runs, and to the right", () => {
    expect(readFrames("next")[0]?.run).toBe(22);
    for (const kind of MOVING_KINDS.filter((other) => other !== "next"))
      for (const { run } of readFrames(kind)) expect(run).toBeCloseTo(0);
  });

  it("spec 011, AC-3: a landing does not move the control", () => {
    expect(controlFrames("land", BUTTON)).toEqual([]);
  });

  test.each(MOVING_KINDS)(
    "spec 011, AC-7: in %s a wide control grows at most 21 px on each side",
    (kind) => {
      const width = 300;

      for (const frame of readFrames(kind, { ...BUTTON, width }))
        expect((width * (frame.width - 1)) / 2).toBeLessThanOrEqual(21.1);
    },
  );

  test.each(MOVING_KINDS)(
    "spec 011, AC-7: in %s no lean moves an edge more than 10 px",
    (kind) => {
      for (const height of [28, 48, 120, 300])
        for (const { lean } of readFrames(kind, { ...BUTTON, height })) {
          const shift = Math.tan((Math.abs(lean) * Math.PI) / 180) * height;
          expect(shift / 2).toBeLessThanOrEqual(10.1);
        }
    },
  );

  it("spec 011, AC-7: the next step runs at most half of the free space", () => {
    const runs = (right: number) =>
      readFrames("next", { ...BUTTON, right }).map(({ run }) => run);

    expect(Math.max(...runs(6))).toBe(3);
    expect(Math.max(...runs(0))).toBeCloseTo(0);
  });
});

describe("FLASH_MS", () => {
  test.each(KINDS)(
    "spec 011, AC-4: only the two larger reactions flash, for a moment: %s",
    (kind) => {
      expect(FLASH_MS[kind]).toBeLessThanOrEqual(LONGEST_FLASH_MS);
      expect(FLASH_MS[kind] > 0).toBe(FLASHING_KINDS.includes(kind));
    },
  );
});
