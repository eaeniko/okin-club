import { describe, expect, it, test, vi } from "vitest";
import {
  drawGain,
  drawWord,
  measureWord,
  wordScale,
  type LabelStyle,
  type Moment,
} from "./draw-label";
import type { Canvas } from "./shape-primitives";

const LIFE_S = 1;
const FRAMES_S = Array.from({ length: 51 }, (_, index) => index / 50);
const STYLE: LabelStyle = {
  colors: {
    ink: "ink",
    paper: "paper",
    shade: "shade",
    product: "product",
    gain: "gain",
    outline: "outline",
  },
  brandFont: "brand",
  textFont: "text",
};
const PLACE = { x: 100, y: 100, width: 160, height: 60 };

function at(time: number, isMuted = false): Moment {
  return { time, life: LIFE_S, isMuted };
}

// A canvas that draws nothing and writes down how solid each thing painted on it is.
function makeCanvas() {
  const alphas: number[] = [];
  const canvas = {
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    transform: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    roundRect: vi.fn(),
    measureText: (text: string) => ({
      width: text.length * 20,
      actualBoundingBoxAscent: 30,
    }),
    fill: () => alphas.push(canvas.globalAlpha),
    stroke: () => alphas.push(canvas.globalAlpha),
    fillText: () => alphas.push(canvas.globalAlpha),
    strokeText: () => alphas.push(canvas.globalAlpha),
  };
  return { ctx: canvas as unknown as Canvas, alphas };
}

describe("wordScale", () => {
  it("spec 011, AC-5: the word lands from close to the eye, settles and leaves by its size", () => {
    expect(wordScale(at(0))).toBeCloseTo(1.9);
    expect(wordScale(at(0.13))).toBeCloseTo(0.92);
    expect(Math.abs(wordScale(at(LIFE_S / 2)) - 1)).toBeLessThanOrEqual(0.02);
    expect(wordScale(at(LIFE_S))).toBe(0);
  });

  it("spec 011, AC-1: a muted word never comes from close to the eye", () => {
    const scales = FRAMES_S.map((time) => wordScale(at(time, true)));

    expect(Math.max(...scales)).toBeLessThanOrEqual(1.1);
    expect(wordScale(at(LIFE_S / 2, true))).toBeCloseTo(1);
    expect(wordScale(at(LIFE_S, true))).toBe(0);
  });
});

describe("spec 011, AC-5: nothing fades", () => {
  test.each([false, true])("the word, muted: %s", (isMuted) => {
    const { ctx, alphas } = makeCanvas();
    const shape = measureWord(ctx, "undo", "POOF!", STYLE);

    for (const time of FRAMES_S)
      drawWord(
        ctx,
        shape,
        { ...PLACE, scale: 1 },
        { ...STYLE, ...at(time, isMuted) },
      );

    expect([...new Set(alphas)]).toEqual([1]);
  });

  test.each([false, true])("the gain, muted: %s", (isMuted) => {
    const { ctx, alphas } = makeCanvas();

    for (const time of FRAMES_S)
      drawGain(ctx, "+20 XP", PLACE, { ...STYLE, ...at(time, isMuted) });

    expect([...new Set(alphas)]).toEqual([1]);
  });
});
