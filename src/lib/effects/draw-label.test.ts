import { describe, expect, it, test } from "vitest";
import { createCanvasStandIn } from "./canvas-stand-in";
import {
  drawGain,
  drawWord,
  measureWord,
  wordScale,
  type LabelStyle,
  type Moment,
} from "./draw-label";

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
    drawingLine: "drawing-line",
  },
  brandFont: "brand",
  textFont: "text",
};
const PLACE = { x: 100, y: 100, width: 160, height: 60 };

function at(time: number, isMuted = false): Moment {
  return { time, life: LIFE_S, isMuted };
}

// The scale of everything painted at one moment.
function readWordScales(moment: Moment) {
  const { ctx, paints } = createCanvasStandIn();
  const shape = measureWord(ctx, "complete", "POW!", STYLE);
  drawWord(ctx, shape, { ...PLACE, scale: 1 }, { ...STYLE, ...moment });
  return paints.flatMap(({ scaleX, scaleY }) => [scaleX, scaleY]);
}

function readGainScales(moment: Moment) {
  const { ctx, paints } = createCanvasStandIn();
  drawGain(ctx, "+20 XP", PLACE, { ...STYLE, ...moment });
  return paints.flatMap(({ scaleX, scaleY }) => [scaleX, scaleY]);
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
    const { ctx, paints } = createCanvasStandIn();
    const shape = measureWord(ctx, "undo", "POOF!", STYLE);

    for (const time of FRAMES_S)
      drawWord(
        ctx,
        shape,
        { ...PLACE, scale: 1 },
        { ...STYLE, ...at(time, isMuted) },
      );

    expect(new Set(paints.map(({ globalAlpha }) => globalAlpha))).toEqual(
      new Set([1]),
    );
  });

  test.each([false, true])("the gain, muted: %s", (isMuted) => {
    const { ctx, paints } = createCanvasStandIn();

    for (const time of FRAMES_S)
      drawGain(ctx, "+20 XP", PLACE, { ...STYLE, ...at(time, isMuted) });

    expect(new Set(paints.map(({ globalAlpha }) => globalAlpha))).toEqual(
      new Set([1]),
    );
  });
});

describe("spec 011, AC-5: what is painted has the size of its moment", () => {
  it("the word is painted large, then at its own size, and is gone at the end", () => {
    const landing = readWordScales(at(0));
    const settled = readWordScales(at(LIFE_S / 2));

    expect(landing.length).toBeGreaterThan(0);
    for (const scale of landing) expect(scale).toBeCloseTo(1.9);
    expect(settled.length).toBeGreaterThan(0);
    for (const scale of settled) expect(scale).toBeCloseTo(1, 1);
    expect(readWordScales(at(LIFE_S))).toEqual([]);
  });

  it("the gain is painted at its own size, gets smaller while it leaves, and is gone at the end", () => {
    const settled = readGainScales(at(LIFE_S / 2));
    const leaving = readGainScales(at(LIFE_S - 0.08));

    expect(settled.length).toBeGreaterThan(0);
    for (const scale of settled) expect(scale).toBeCloseTo(1);
    expect(leaving.length).toBeGreaterThan(0);
    expect(Math.max(...leaving)).toBeLessThan(0.7);
    expect(readGainScales(at(LIFE_S))).toEqual([]);
  });
});
