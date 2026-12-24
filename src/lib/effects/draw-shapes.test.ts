import { afterEach, beforeEach, describe, expect, it, test, vi } from "vitest";
import { createCanvasStandIn, PathStandIn } from "./canvas-stand-in";
import { drawShapes, eraseButton } from "./draw-shapes";
import { REACTION_LIVES_MS, type ReactionKind } from "./reaction-kinds";
import { createTones } from "./reaction-tones";
import type { Point, ShapeScene } from "./shape-primitives";

const KINDS = Object.keys(REACTION_LIVES_MS) as ReactionKind[];
// The engine never draws before the first of these.
const FIRST_DRAWING_S = 0.04;
const TIMES_S = [FIRST_DRAWING_S, 0.06, 0.15, 0.3, 0.6];
const FRAME_S = 1 / 24;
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
  button: { x: 300, y: 250, width: 160, height: 48 },
  cornerRadius: 24,
  screen: { width: 800, height: 600 },
  tones: TONES,
  seed: 7,
  things: [],
};
const PHONE = { width: 390, height: 844 };
const CONTROLS: { control: string; scene: ShapeScene }[] = [
  { control: "a button", scene: SCENE },
  {
    control: "a checkbox",
    scene: {
      ...SCENE,
      button: { x: 40, y: 300, width: 28, height: 28 },
      cornerRadius: 8,
      screen: PHONE,
    },
  },
  {
    control: "a row as wide as a phone",
    scene: {
      ...SCENE,
      button: { x: 25, y: 400, width: 340, height: 48 },
      cornerRadius: 16,
      screen: PHONE,
    },
  },
  {
    control: "a round button at the edge of the screen",
    scene: {
      ...SCENE,
      button: { x: 346, y: 0, width: 44, height: 44 },
      cornerRadius: 22,
      screen: PHONE,
    },
  },
];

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

function findCenter({ button }: ShapeScene): Point {
  return {
    x: button.x + button.width / 2,
    y: button.y + button.height / 2,
  };
}

// How far a point is from the edge of the control: negative inside it.
function measureGap(scene: ShapeScene, point: Point) {
  const { button, cornerRadius } = scene;
  const center = findCenter(scene);
  const across =
    Math.abs(point.x - center.x) - (button.width / 2 - cornerRadius);
  const down =
    Math.abs(point.y - center.y) - (button.height / 2 - cornerRadius);
  return (
    Math.hypot(Math.max(0, across), Math.max(0, down)) +
    Math.min(0, Math.max(across, down)) -
    cornerRadius
  );
}

// How many of the four corners of the control, seen from its center, a shape has points in.
function countCorners(scene: ShapeScene, points: readonly Point[]) {
  const center = findCenter(scene);
  return new Set(
    points.map(({ x, y }) => `${String(x > center.x)} ${String(y > center.y)}`),
  ).size;
}

// A copy of the outline goes all around the control, always at the same distance from it.
function isCopyOfOutline(scene: ShapeScene, points: readonly Point[]) {
  const gaps = points.map((point) => measureGap(scene, point));
  return (
    countCorners(scene, points) === 4 &&
    Math.max(...gaps) - Math.min(...gaps) < 4
  );
}

function measureReach(kind: ReactionKind, time: number, scene: ShapeScene) {
  const points = readPoints(kind, time, scene);
  return Math.max(...points.map((point) => measureGap(scene, point)));
}

type Fill = Readonly<{
  color: string;
  corners: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}>;

// The shapes filled with paint, in order, each with the room it takes. What is inside a clip does not count.
function readFills(kind: ReactionKind, time: number): Fill[] {
  return paintShapes(kind, time)
    .filter(({ call, points }) => call === "fill" && points.length > 0)
    .map(({ color, points }) => ({
      color,
      corners: countCorners(SCENE, points),
      left: Math.min(...points.map((point) => point.x)),
      right: Math.max(...points.map((point) => point.x)),
      top: Math.min(...points.map((point) => point.y)),
      bottom: Math.max(...points.map((point) => point.y)),
    }));
}

const widthOf = ({ left, right }: Fill) => right - left;
// The light on a white drop has the same color as the dark side of the smoke, but it is much smaller.
const LARGEST_DROP_LIGHT = 12;

function findSmoke(fills: readonly Fill[]) {
  return fills.filter(
    (fill) =>
      fill.color === TONES.smokeShade && widthOf(fill) > LARGEST_DROP_LIGHT,
  );
}

function findRing(fills: readonly Fill[]) {
  const { button } = SCENE;
  return fills.findIndex(
    ({ color, corners, top, bottom }) =>
      color === TONES.base &&
      corners === 4 &&
      top < button.y &&
      bottom > button.y + button.height,
  );
}

// A drop has the color of the app or is white. The stroke and the smoke may have them too: leave those out of the list.
function findDrops(fills: readonly Fill[]) {
  return fills.filter(({ color }) => [TONES.base, TONES.paper].includes(color));
}

describe.each(CONTROLS)("spec 011: on $control", ({ scene }) => {
  describe.each(KINDS)("%s", (kind) => {
    test.each(TIMES_S)(
      "spec 011, AC-2: at %s s no shape is a copy of the outline of the control",
      (time) => {
        const { ctx, paints } = createCanvasStandIn();
        const outlines = [
          vi.spyOn(ctx, "roundRect"),
          vi.spyOn(PathStandIn.prototype, "roundRect"),
        ];

        drawShapes(ctx, kind, scene, time);

        expect(
          paints.filter(({ points }) => isCopyOfOutline(scene, points)),
        ).toEqual([]);
        for (const outline of outlines) expect(outline).not.toHaveBeenCalled();
      },
    );

    it("spec 011, AC-1: the first drawing already shows something", () => {
      for (const time of [FIRST_DRAWING_S, 0.06])
        expect(readPoints(kind, time, scene).length).toBeGreaterThan(0);
    });

    it("spec 011, AC-5: everything has left at the end", () => {
      const endS = REACTION_LIVES_MS[kind] / 1000 + 0.06;

      expect(paintShapes(kind, endS, scene)).toEqual([]);
    });
  });

  it("spec 011, AC-1: the size of the drawing says how big the thing was", () => {
    const [small, good, big] = (["save", "complete", "unlock"] as const).map(
      (kind) => measureReach(kind, 0.2, scene),
    );

    expect(small).toBeLessThan(good ?? 0);
    expect(good).toBeLessThan(big ?? 0);
  });
});

test.each(KINDS)(
  "spec 011, AC-5: %s never fades, in any drawing of its life",
  (kind) => {
    const lifeS = REACTION_LIVES_MS[kind] / 1000;
    for (let time = FIRST_DRAWING_S; time <= lifeS; time += FRAME_S)
      for (const paint of paintShapes(kind, time)) {
        expect(paint.globalAlpha).toBe(1);
        expect(paint.globalCompositeOperation).toBe("source-over");
        // Six digits: a color with eight would be see-through.
        expect(paint.color).toMatch(/^#[0-9a-f]{6}$/);
      }
  },
);

describe("spec 011, AC-1: the parts of each reaction", () => {
  const { button } = SCENE;
  const buttonRight = button.x + button.width;
  const buttonBottom = button.y + button.height;

  it("spec 011, AC-1: save paints a line under the control", () => {
    const [start] = readFills("save", FIRST_DRAWING_S);
    const [line] = readFills("save", 0.15);

    expect(start?.color).toBe(TONES.base);
    expect(start?.top).toBeGreaterThan(buttonBottom);
    expect(line?.color).toBe(TONES.base);
    expect(line?.top).toBeGreaterThan(buttonBottom);
    expect(line && widthOf(line)).toBeGreaterThan(button.width * 0.8);
  });

  it("spec 011, AC-1: save throws a few drops and one puff", () => {
    const fills = readFills("save", 0.25);
    const drops = findDrops(fills).filter(
      (fill) => widthOf(fill) < button.width / 4,
    );

    expect(findSmoke(fills)).toHaveLength(1);
    expect(drops.length).toBeGreaterThan(0);
    expect(drops.length).toBeLessThanOrEqual(5);
  });

  it.each([
    { kind: "complete", lumps: 6, mostDrops: 16 },
    { kind: "unlock", lumps: 11, mostDrops: 20 },
  ] as const)(
    "spec 011, AC-1: $kind has smoke, then a stroke around the control, then drops",
    ({ kind, lumps, mostDrops }) => {
      const fills = readFills(kind, 0.25);
      const ring = findRing(fills);
      const drops = findDrops(fills.slice(ring + 1));

      expect(ring).toBeGreaterThan(0);
      expect(findSmoke(fills.slice(0, ring))).toHaveLength(lumps);
      expect(findSmoke(fills)).toHaveLength(lumps);
      expect(drops.length).toBeGreaterThan(4);
      expect(drops.length).toBeLessThanOrEqual(mostDrops);
    },
  );

  it("spec 011, AC-1: only unlock has a wide stroke, behind everything", () => {
    const [wide] = readFills("unlock", 0.15);

    expect(wide?.color).toBe(TONES.deep);
    expect(wide?.left).toBeLessThan(button.x);
    expect(wide?.right).toBeGreaterThan(buttonRight);
    expect(readFills("complete", 0.15).map(({ color }) => color)).not.toContain(
      TONES.deep,
    );
  });

  it("spec 011, AC-1: next runs to the right, past the control, and throws drops", () => {
    const [start] = readFills("next", FIRST_DRAWING_S);
    const [wide] = readFills("next", 0.15);

    expect([start?.color, wide?.color]).toEqual([TONES.deep, TONES.deep]);
    expect(wide?.right).toBeGreaterThan(start?.right ?? Infinity);
    expect(wide?.right).toBeGreaterThan(buttonRight);
    // The stroke has two other tones: these two are only in the drops.
    expect(findDrops(readFills("next", 0.3)).length).toBeGreaterThan(4);
  });

  it("spec 011, AC-1: in the next step, the dust of the start stays behind", () => {
    const places = readPoints("next", 0.8).map((point) => point.x);

    expect(places.length).toBeGreaterThan(0);
    expect(Math.max(...places)).toBeLessThan(button.x);
  });

  it("spec 011, AC-1: undo takes back a stroke that was all around the control", () => {
    const [whole] = readFills("undo", FIRST_DRAWING_S);
    const [remaining] = readFills("undo", 0.25);

    expect(whole).toMatchObject({ color: TONES.grayShade, corners: 4 });
    expect(remaining?.color).toBe(TONES.grayShade);
    expect(remaining?.corners).toBeLessThan(4);
    expect(remaining?.right).toBeLessThan(button.x + button.width / 2);
  });

  it("spec 011, AC-1: undo leaves four drops that run down and three puffs", () => {
    const paint = (time: number) => {
      const fills = readFills("undo", time).filter(
        ({ color }) => color === TONES.grayShade,
      );
      return {
        drops: fills.filter(({ top }) => top > buttonBottom),
        puffs: fills.filter(({ top }) => top <= buttonBottom),
      };
    };
    // The stroke is gone by now.
    const { drops, puffs } = paint(0.5);
    const [later] = paint(0.55).drops;

    expect(drops).toHaveLength(4);
    expect(later?.bottom).toBeGreaterThan(drops[0]?.bottom ?? Infinity);
    expect(puffs).toHaveLength(3);
    for (const { left } of puffs) expect(left).toBeLessThan(button.x);
  });

  it("spec 011, AC-1: what is taken back is gray", () => {
    const { ink, gray, grayShade, grayFold } = TONES;
    const colors = TIMES_S.flatMap((time) =>
      paintShapes("undo", time).map(({ color }) => color),
    );

    expect(new Set(colors)).toEqual(new Set([ink, gray, grayShade, grayFold]));
  });

  it("spec 011, AC-1: a landing raises dust in the two bottom corners, larger on a wide screen", () => {
    const measureDust = (width: number) => {
      const screen = { width, height: SCENE.screen.height };
      const points = readPoints("land", 0.2, { ...SCENE, screen });
      const left = points.filter(({ x }) => x < width / 2);
      const right = points.filter(({ x }) => x > width / 2);
      return {
        left: Math.max(...left.map((point) => point.x)),
        right: Math.max(...right.map(({ x }) => width - x)),
        top: Math.max(...points.map(({ y }) => screen.height - y)),
      };
    };
    const phone = measureDust(PHONE.width);
    const narrow = measureDust(700);
    const wide = measureDust(3000);

    for (const side of ["left", "right", "top"] as const) {
      expect(narrow[side]).toBeGreaterThan(40);
      expect(narrow[side]).toBeLessThan(250);
      // A phone has the same dust: it only gets larger, never smaller.
      expect(phone[side]).toBeCloseTo(narrow[side]);
      expect(wide[side] / narrow[side]).toBeCloseTo(1.7);
    }
  });
});

it("spec 011, AC-7: the control is erased with the lean, the size and the run it has", () => {
  const { ctx, paints } = createCanvasStandIn();
  const { button } = SCENE;
  const center = findCenter(SCENE);
  const matrix = { a: 1.2, b: 0, c: -0.3, d: 1.1, e: 12, f: 0 };

  eraseButton(ctx, { ...SCENE, ringPx: 0 }, matrix as DOMMatrix);

  const [erased, ...others] = paints;
  const points = erased?.points ?? [];
  const top = Math.min(...points.map((point) => point.y));
  const topLine = points
    .filter((point) => point.y - top < 0.01)
    .map((point) => point.x);
  const topShift = (matrix.c * -button.height) / 2 + matrix.e;
  expect(others).toEqual([]);
  expect(erased?.globalCompositeOperation).toBe("destination-out");
  expect(center.y - top).toBeCloseTo((button.height / 2) * matrix.d);
  expect((Math.min(...topLine) + Math.max(...topLine)) / 2).toBeCloseTo(
    center.x + topShift,
  );
});

it("spec 011, AC-7: the ring around the control is erased with rounder corners, so what is erased has its shape", () => {
  const { ctx } = createCanvasStandIn();
  const roundRect = vi.spyOn(ctx, "roundRect");
  const { width, height } = SCENE.button;
  const still = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 } as DOMMatrix;

  eraseButton(ctx, { ...SCENE, ringPx: 6 }, still);

  expect(roundRect.mock.calls).toEqual([
    [
      -width / 2 - 6,
      -height / 2 - 6,
      width + 12,
      height + 12,
      SCENE.cornerRadius + 6,
    ],
  ]);
});
