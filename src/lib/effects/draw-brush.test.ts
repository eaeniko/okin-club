import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvasStandIn, PathStandIn } from "./canvas-stand-in";
import { drawStroke, pathAround, pathUnder } from "./draw-brush";

import { drawWideStroke } from "./draw-wide-stroke";
import { createTones } from "./reaction-tones";
import { INK_WIDTH, type Point, type ShapeScene } from "./shape-primitives";

const SCENE: ShapeScene = {
  button: { x: 300, y: 250, width: 160, height: 48 },
  cornerRadius: 24,
  screen: { width: 800, height: 600 },
  tones: createTones({
    ink: "#0a0910",
    paper: "#f4f1ff",
    shade: "#d2cee8",
    product: "#8b5cf6",
    gain: "#ffc53d",
    outline: "#6a6494",
    drawingLine: "#a39bc8",
  }),
  seed: 7,
  things: [],
};
const { base, deep, light, ink } = SCENE.tones;
const WHOLE = { from: 0, to: 1 };
const PARTS = Array.from({ length: 48 }, (_, index) => 0.02 * (index + 1));
// From its first end to the last one, as the paint leaves, or back, as an undo takes it.
const LEAVING = PARTS.map((from) => ({ from, to: 1 }));
const TAKEN_BACK = PARTS.map((to) => ({ from: 0, to }));

// The widths of draw-shapes.ts.
const STROKES = [
  { name: "a small line", path: pathUnder(SCENE), width: 13, spans: LEAVING },
  {
    name: "around the control",
    path: pathAround(SCENE, { gap: 34 }),
    width: 27,
    spans: LEAVING,
  },
  {
    name: "around it, in a big one",
    path: pathAround(SCENE, { gap: 46, flat: 0.86 }),
    width: 36,
    spans: LEAVING,
  },
  {
    name: "back",
    path: pathAround(SCENE, { gap: 26 }),
    width: 20,
    spans: TAKEN_BACK,
  },
];
const WIDE_STROKES = [
  { name: "a big one", length: 490, width: 128, tilt: -0.1 },
  { name: "the next step", length: 410, width: 86, tilt: -0.035 },
  { name: "the next step of a checkbox", length: 278, width: 66, tilt: -0.035 },
];

beforeEach(() => {
  vi.stubGlobal("Path2D", PathStandIn);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// A shape goes along one edge, comes back along the other, and closes.
function measureWidest(shape: readonly Point[]) {
  const edges = shape.slice(0, -1);
  const widths = edges.slice(0, edges.length / 2).map((point, index) => {
    const across = edges.at(-1 - index) ?? point;
    return Math.hypot(across.x - point.x, across.y - point.y);
  });
  return Math.max(...widths);
}

type Span = Readonly<{ from: number; to: number }>;

function measureStroke({ path, width }: (typeof STROKES)[number], span: Span) {
  const { ctx, paints } = createCanvasStandIn();
  drawStroke(ctx, path, {
    ...span,
    width,
    color: base,
    light,
    ink,
    seed: SCENE.seed,
  });
  const [line, ...hairs] = paints.filter(({ call }) => call === "stroke");
  return {
    paint: measureWidest(line?.points ?? []),
    // Half of the line is under the paint: what shows of the two sides together is the width of one.
    line: line?.lineWidth ?? NaN,
    hairs: hairs.reduce((sum, { lineWidth }) => sum + lineWidth, 0),
  };
}

// Ten steps along each edge of a lock, both ends included, and the point that closes it.
const LOCK_POINTS = 23;

function measureLocks(stroke: (typeof WIDE_STROKES)[number], span: Span) {
  const { ctx, paints } = createCanvasStandIn();
  drawWideStroke(ctx, SCENE, { ...stroke, ...span, light });
  const lines = paints.filter(({ call }) => call === "stroke");
  const all = paints.find(({ color }) => color === deep)?.points ?? [];
  return Array.from({ length: all.length / LOCK_POINTS }, (_, index) => {
    const lock = all.slice(index * LOCK_POINTS, (index + 1) * LOCK_POINTS);
    const [start] = lock;
    const line = lines.find(({ points }) =>
      points.some(({ x, y }) => x === start?.x && y === start.y),
    );
    return { paint: measureWidest(lock), line: line?.lineWidth ?? NaN };
  });
}

describe.each(STROKES)("spec 011: the stroke $name", (stroke) => {
  it("spec 011, AC-5: leaves thin and in its color, never as a shape of ink", () => {
    for (const span of stroke.spans) {
      const { paint, line, hairs } = measureStroke(stroke, span);
      expect(paint).toBeGreaterThan(line);
      expect(hairs).toBeLessThan(paint / 2);
    }
  });

  it("spec 011, AC-1: has the whole line and its hairs while it is whole", () => {
    const { line, hairs } = measureStroke(stroke, WHOLE);

    expect(line).toBe(2 * INK_WIDTH);
    // Five of them, each at least this part of the stroke.
    expect(hairs).toBeGreaterThan(5 * 0.035 * stroke.width);
  });
});

describe.each(WIDE_STROKES)("spec 011: the wide stroke of $name", (stroke) => {
  it("spec 011, AC-5: each lock leaves thin and in its color", () => {
    const spans = LEAVING.map((span) => measureLocks(stroke, span));

    expect(spans.filter((locks) => locks.length > 0).length).toBeGreaterThan(
      30,
    );
    for (const { paint, line } of spans.flat())
      expect(paint).toBeGreaterThan(line);
  });

  it("spec 011, AC-1: each lock has the whole line while it is whole", () => {
    const locks = measureLocks(stroke, WHOLE);

    expect(locks.length).toBeGreaterThanOrEqual(9);
    for (const { line } of locks) expect(line).toBe(2 * INK_WIDTH);
  });
});
