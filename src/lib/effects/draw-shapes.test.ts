import { afterEach, beforeEach, describe, expect, it, test, vi } from "vitest";
import { createCanvasStandIn, PathStandIn } from "./canvas-stand-in";
import { drawShapes } from "./draw-shapes";
import { REACTION_LIVES_MS, type ReactionKind } from "./reaction-kinds";
import { createTones } from "./reaction-tones";
import type { Point, ShapeScene } from "./shape-primitives";

const KINDS = Object.keys(REACTION_LIVES_MS) as ReactionKind[];
// The engine never draws before the first of these.
const FIRST_DRAWING_S = 0.04;
const TIMES_S = [FIRST_DRAWING_S, 0.06, 0.15, 0.3, 0.6];
const FRAME_S = 1 / 24;
const BUTTON = { x: 300, y: 250, width: 160, height: 48 };
const CENTER = {
  x: BUTTON.x + BUTTON.width / 2,
  y: BUTTON.y + BUTTON.height / 2,
};
const SCREEN = { width: 800, height: 600 };
const TONES = createTones({
  ink: "#0a0910",
  paper: "#f4f1ff",
  shade: "#d2cee8",
  product: "#8b5cf6",
  gain: "#ffc53d",
  outline: "#6a6494",
  drawingLine: "#a39bc8",
});
const SCENE: ShapeScene = {
  button: BUTTON,
  cornerRadius: BUTTON.height / 2,
  screen: SCREEN,
  tones: TONES,
  seed: 7,
};

beforeEach(() => {
  vi.stubGlobal("Path2D", PathStandIn);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function paintShapes(kind: ReactionKind, time: number, scene = SCENE) {
  const { ctx, paints } = createCanvasStandIn();
  drawShapes(ctx, kind, scene, time);
  return paints;
}

function readPoints(kind: ReactionKind, time: number, scene = SCENE) {
  return paintShapes(kind, time, scene).flatMap(({ points }) => points);
}

// How far a point is from the edge of the control: negative inside it.
function measureGap({ x, y }: Point) {
  const { cornerRadius } = SCENE;
  const across =
    Math.abs(x - CENTER.x) - Math.max(0, BUTTON.width / 2 - cornerRadius);
  const down =
    Math.abs(y - CENTER.y) - Math.max(0, BUTTON.height / 2 - cornerRadius);
  return (
    Math.hypot(Math.max(0, across), Math.max(0, down)) +
    Math.min(0, Math.max(across, down)) -
    cornerRadius
  );
}

// A copy of the outline goes all around the control, always at the same distance from it.
function isCopyOfOutline(points: readonly Point[]) {
  const sides = new Set(
    points.map(({ x, y }) => `${String(x > CENTER.x)} ${String(y > CENTER.y)}`),
  );
  const gaps = points.map(measureGap);
  return sides.size === 4 && Math.max(...gaps) - Math.min(...gaps) < 4;
}

function measureReach(kind: ReactionKind, time: number) {
  return Math.max(...readPoints(kind, time).map(measureGap));
}

describe.each(KINDS)("%s", (kind) => {
  test.each(TIMES_S)(
    "spec 011, AC-2: at %s s no shape is a copy of the outline of the control",
    (time) => {
      const { ctx, paints } = createCanvasStandIn();
      const outlines = [
        vi.spyOn(ctx, "roundRect"),
        vi.spyOn(PathStandIn.prototype, "roundRect"),
      ];

      drawShapes(ctx, kind, SCENE, time);

      expect(paints.filter(({ points }) => isCopyOfOutline(points))).toEqual(
        [],
      );
      for (const outline of outlines) expect(outline).not.toHaveBeenCalled();
    },
  );

  it("spec 011, AC-1: the first drawing already shows something", () => {
    for (const time of [FIRST_DRAWING_S, 0.06])
      expect(readPoints(kind, time).length).toBeGreaterThan(0);
  });

  it("spec 011, AC-5: nothing fades, in any drawing of its life", () => {
    const lifeS = REACTION_LIVES_MS[kind] / 1000;
    for (let time = FIRST_DRAWING_S; time <= lifeS; time += FRAME_S)
      for (const {
        globalAlpha,
        globalCompositeOperation,
        color,
      } of paintShapes(kind, time)) {
        expect(globalAlpha).toBe(1);
        expect(globalCompositeOperation).toBe("source-over");
        // Six digits: a color with eight would be see-through.
        expect(color).toMatch(/^#[0-9a-f]{6}$/);
      }
  });

  it("spec 011, AC-5: everything has left at the end", () => {
    expect(paintShapes(kind, REACTION_LIVES_MS[kind] / 1000 + 0.06)).toEqual(
      [],
    );
  });
});

describe("drawShapes", () => {
  it("spec 011, AC-1: the size of the drawing says how big the thing was", () => {
    const [small, good, big] = (["save", "complete", "unlock"] as const).map(
      (kind) => measureReach(kind, 0.2),
    );

    expect(small).toBeLessThan(good ?? 0);
    expect(good).toBeLessThan(big ?? 0);
  });

  it("spec 011, AC-1: something small starts as a line under the control", () => {
    const heights = readPoints("save", FIRST_DRAWING_S).map((point) => point.y);

    expect(Math.min(...heights)).toBeGreaterThan(BUTTON.y + BUTTON.height);
  });

  it("spec 011, AC-1: in the next step, the dust of the start stays behind", () => {
    const places = readPoints("next", 0.8).map((point) => point.x);

    expect(places.length).toBeGreaterThan(0);
    expect(Math.max(...places)).toBeLessThan(BUTTON.x);
  });

  it("spec 011, AC-1: what is taken back is gray, and its paint runs down", () => {
    const { ink, gray, grayShade, grayFold } = TONES;
    const colors = TIMES_S.flatMap((time) =>
      paintShapes("undo", time).map(({ color }) => color),
    );
    const heights = readPoints("undo", 0.6).map((point) => point.y);

    expect(new Set(colors)).toEqual(new Set([ink, gray, grayShade, grayFold]));
    expect(Math.max(...heights)).toBeGreaterThan(BUTTON.y + BUTTON.height + 40);
  });

  it("spec 011, AC-1: a landing raises dust in the two bottom corners, larger on a wide screen", () => {
    const measureDust = (width: number) => {
      const screen = { width, height: SCREEN.height };
      const points = readPoints("land", 0.2, { ...SCENE, screen });
      const left = points.filter(({ x }) => x < width / 2);
      const right = points.filter(({ x }) => x > width / 2);
      return {
        left: Math.max(...left.map((point) => point.x)),
        right: Math.max(...right.map(({ x }) => width - x)),
        top: Math.max(...points.map(({ y }) => SCREEN.height - y)),
      };
    };
    const narrow = measureDust(700);
    const wide = measureDust(3000);

    for (const side of ["left", "right", "top"] as const) {
      expect(narrow[side]).toBeGreaterThan(40);
      expect(narrow[side]).toBeLessThan(250);
      expect(wide[side] / narrow[side]).toBeCloseTo(1.7);
    }
  });
});
