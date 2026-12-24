import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvasStandIn } from "./canvas-stand-in";
import { measureGain } from "./draw-label";
import { drawShapes } from "./draw-shapes";
import { createReactionEngine } from "./reaction-engine";
import { placeReaction } from "./reaction-layout";

// The shapes have tests of their own: here only the texts and the erased control count.
vi.mock("./draw-shapes", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./draw-shapes")>()),
  drawShapes: vi.fn(),
}));

const START_MS = 5000;
const MIDDLE_MS = 325;
const SCREEN = { width: 1280, height: 860 };
const BUTTON = { x: 600, y: 400, width: 100, height: 48 };
const GAIN = "+20 XP";

let drawNextFrame: FrameRequestCallback | undefined;

beforeEach(() => {
  drawNextFrame = undefined;
  vi.spyOn(performance, "now").mockReturnValue(START_MS);
  vi.stubGlobal("window", { devicePixelRatio: 1 });
  vi.stubGlobal("getComputedStyle", () => ({
    borderTopLeftRadius: "24px",
    getPropertyValue: (name: string) => name,
  }));
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    drawNextFrame = callback;
    return 1;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// Plays a reaction of the button and gives what is painted in the middle of its life.
function paintReaction(
  reaction: Parameters<ReturnType<typeof createReactionEngine>["play"]>[1],
) {
  const { ctx, paints } = createCanvasStandIn();
  const canvas = {
    clientWidth: SCREEN.width,
    clientHeight: SCREEN.height,
    getContext: () => ctx,
  } as unknown as HTMLCanvasElement;
  const target = {
    isConnected: true,
    getBoundingClientRect: () => BUTTON,
  } as unknown as Element;

  createReactionEngine(canvas).play(target, reaction);
  drawNextFrame?.(START_MS + MIDDLE_MS);
  return { ctx, paints };
}

describe("createReactionEngine", () => {
  it("spec 011, AC-1: without a word, the gain is painted in the place of the word", () => {
    const { ctx, paints } = paintReaction({
      kind: "save",
      word: null,
      gain: GAIN,
    });
    const style = { colors: {}, brandFont: "", textFont: "" };
    const { word: place } = placeReaction({
      button: BUTTON,
      screen: SCREEN,
      word: measureGain(ctx, GAIN, style as Parameters<typeof measureGain>[2]),
      gain: null,
    });

    const texts = paints.filter(({ call }) => call === "fillText");

    expect(texts.map(({ text }) => text)).toEqual([GAIN]);
    expect(texts[0]?.x).toBeCloseTo(place.x + place.width / 2);
    expect(texts[0]?.y).toBeCloseTo(place.y + place.height / 2);
  });

  it("spec 011, AC-1: the shapes get the tones of the control's own colors", () => {
    paintReaction({ kind: "undo", word: "POOF!" });

    const [, , scene] = vi.mocked(drawShapes).mock.lastCall ?? [];

    expect(scene?.tones).toMatchObject({
      ink: "--color-background",
      base: "--color-product",
      gray: "--color-drawing-line",
      grayShade: "--color-brand-outline",
    });
  });

  it("spec 011, AC-7: the control is erased after the word and the gain, so neither covers it", () => {
    const { paints } = paintReaction({
      kind: "complete",
      word: "POW!",
      gain: GAIN,
    });

    const lastText = paints.findLastIndex(({ call }) => call === "fillText");
    const erased = paints.findLastIndex(
      ({ call, globalCompositeOperation }) =>
        call === "fill" && globalCompositeOperation === "destination-out",
    );

    expect(paints[lastText]?.text).toBe(GAIN);
    expect(erased).toBeGreaterThan(lastText);
    expect(paints[erased]).toMatchObject({
      x: BUTTON.x + BUTTON.width / 2,
      y: BUTTON.y + BUTTON.height / 2,
    });
  });
});
