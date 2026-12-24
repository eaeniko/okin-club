import { describe, expect, test, vi } from "vitest";
import { drawShapes } from "./draw-shapes";
import type { ReactionKind } from "./reaction-kinds";
import type { Canvas, ShapeScene } from "./shape-primitives";

const KINDS = [
  "complete",
  "unlock",
  "save",
  "next",
  "undo",
  "land",
] as const satisfies readonly ReactionKind[];
const TIMES_S = [0.05, 0.15, 0.3, 0.45, 0.6];
const SCENE: ShapeScene = {
  button: { x: 100, y: 100, width: 160, height: 48 },
  cornerRadius: 24,
  screen: { width: 800, height: 600 },
  colors: {
    ink: "ink",
    paper: "paper",
    shade: "shade",
    product: "product",
    gain: "gain",
    outline: "outline",
  },
  seed: 7,
};

// A canvas that draws nothing and writes down how many straight sides each shape has.
function makeCanvas() {
  const straightSides: number[] = [];
  const lineEnds: string[] = [];
  const canvas = {
    lineCap: "butt",
    lineJoin: "miter",
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    arc: vi.fn(),
    roundRect: vi.fn(),
    fillRect: vi.fn(),
    moveTo: vi.fn(),
    fill: vi.fn(),
    closePath: vi.fn(),
    beginPath: () => straightSides.push(0),
    lineTo: () => {
      straightSides.push((straightSides.pop() ?? 0) + 1);
    },
    stroke: () => {
      lineEnds.push(canvas.lineCap, canvas.lineJoin);
    },
  };
  return { canvas, straightSides, lineEnds };
}

describe("spec 010, AC-6: the shapes of the reactions", () => {
  test.each(KINDS)("%s has only round shapes, with no corner", (kind) => {
    const { canvas, straightSides, lineEnds } = makeCanvas();

    for (const time of TIMES_S)
      drawShapes(canvas as unknown as Canvas, kind, SCENE, time);

    expect(straightSides.length).toBeGreaterThan(0);
    // Two straight sides in one shape would meet at a corner.
    expect(Math.max(...straightSides)).toBeLessThanOrEqual(1);
    expect(canvas.closePath).not.toHaveBeenCalled();
    expect(lineEnds.filter((end) => end !== "round")).toEqual([]);
  });
});
