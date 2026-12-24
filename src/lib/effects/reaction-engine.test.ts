import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvasStandIn } from "./canvas-stand-in";
import { FLASH_MS } from "./control-motion";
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
// One frame of a screen: sooner than the next drawing.
const FRAME_MS = 16;
const SCREEN = { width: 1280, height: 860 };
const BUTTON = { x: 600, y: 400, width: 100, height: 48 };
const GAIN = "+20 XP";
// How the canvas takes paint away.
const ERASING = "destination-out";
// The colors of the stand-in are the names of their variables.
const PAPER = "--color-foreground";
const PRODUCT = "--color-product";
const PAPER_BACKGROUND = "rgb(244, 241, 255)";
const REST = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
// Run to the right, leaning and larger: around the center, like the browser does it.
const MOVED = { a: 1.2, b: 0, c: -0.3, d: 1.1, e: 12, f: 0 };

let drawNextFrame: FrameRequestCallback | undefined;
let matrix = REST;
let pageWidth = SCREEN.width;
// How far down the page took the button, when it scrolls.
let buttonDrop = 0;
// The computed width of a control that takes no room on the page; null while it takes some.
let noBoxWidth: string | null = null;
let backgroundColor = "rgb(139, 92, 246)";

beforeEach(() => {
  drawNextFrame = undefined;
  matrix = REST;
  pageWidth = SCREEN.width;
  buttonDrop = 0;
  noBoxWidth = null;
  backgroundColor = "rgb(139, 92, 246)";
  vi.spyOn(performance, "now").mockReturnValue(START_MS);
  vi.stubGlobal("window", { devicePixelRatio: 1 });
  vi.stubGlobal("getComputedStyle", () => ({
    borderTopLeftRadius: "24px",
    width: noBoxWidth ?? `${String(BUTTON.width)}px`,
    height: `${String(BUTTON.height)}px`,
    transform: "",
    backgroundColor,
    // The text of the page has the color of the paper.
    color: PAPER_BACKGROUND,
    getPropertyValue: (name: string) => name,
  }));
  vi.stubGlobal(
    "DOMMatrix",
    vi.fn(function readMatrix() {
      return matrix;
    }),
  );
  vi.stubGlobal("document", {
    documentElement: {
      get clientWidth() {
        return pageWidth;
      },
    },
  });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    drawNextFrame = callback;
    return 1;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

type EngineReaction = Parameters<
  ReturnType<typeof createReactionEngine>["play"]
>[1];

// The box of the browser goes around the control as it is now.
function readBox() {
  const width = BUTTON.width * matrix.a + BUTTON.height * Math.abs(matrix.c);
  const height = BUTTON.height * matrix.d;
  return {
    x: BUTTON.x + BUTTON.width / 2 + matrix.e - width / 2,
    y: BUTTON.y + buttonDrop + BUTTON.height / 2 + matrix.f - height / 2,
    width,
    height,
  };
}

function createTarget({ hasFocusRing = false } = {}) {
  const cancels: ReturnType<typeof vi.fn>[] = [];
  const animate = vi.fn<
    (frames: Keyframe[], durationMs: number) => { cancel: () => void }
  >(() => {
    const cancel = vi.fn();
    cancels.push(cancel);
    return { cancel };
  });
  const target = {
    getClientRects: () => (noBoxWidth === null ? [readBox()] : []),
    getBoundingClientRect: readBox,
    matches: (selector: string) =>
      hasFocusRing && selector.includes(":focus-visible"),
    animate,
  };
  return { element: target as unknown as Element, animate, cancels };
}

function createEngine(things: readonly HTMLCanvasElement[] = []) {
  const { ctx, paints } = createCanvasStandIn();
  const canvas = {
    clientWidth: SCREEN.width,
    clientHeight: SCREEN.height,
    getContext: () => ctx,
  } as unknown as HTMLCanvasElement;
  return { engine: createReactionEngine(canvas, things), ctx, paints };
}

// Plays a reaction of the button and gives what is painted in the middle of its life.
function paintReaction(reaction: EngineReaction) {
  const { engine, ctx, paints } = createEngine();
  engine.play(createTarget().element, reaction);
  drawNextFrame?.(START_MS + MIDDLE_MS);
  return { ctx, paints };
}

const COMPLETE: EngineReaction = { kind: "complete", word: "POW!" };

// The tones of the drawing at one moment of the reaction.
function readTones(ageMs: number) {
  vi.mocked(drawShapes).mockClear();
  drawNextFrame?.(START_MS + ageMs);
  const [, , scene] = vi.mocked(drawShapes).mock.lastCall ?? [];
  return scene?.tones;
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
      base: PRODUCT,
      gray: "--color-drawing-line",
      grayShade: "--color-brand-outline",
    });
  });

  it("spec 011, AC-6: the shapes get the things of the app", () => {
    const things = [{ width: 0 } as HTMLCanvasElement];
    const { engine } = createEngine(things);
    engine.play(createTarget().element, { kind: "unlock", word: "TA-DA!" });
    drawNextFrame?.(START_MS + MIDDLE_MS);

    const [, , scene] = vi.mocked(drawShapes).mock.lastCall ?? [];

    expect(scene?.things).toBe(things);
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
        call === "fill" && globalCompositeOperation === ERASING,
    );

    expect(paints[lastText]?.text).toBe(GAIN);
    expect(erased).toBeGreaterThan(lastText);
    expect(paints[erased]).toMatchObject({
      x: BUTTON.x + BUTTON.width / 2,
      y: BUTTON.y + BUTTON.height / 2,
    });
  });
  it("spec 011, AC-7: the drawing keeps the place at rest, and the control is erased with the shape it has now", () => {
    matrix = MOVED;
    const { paints } = paintReaction(COMPLETE);

    const [, , scene] = vi.mocked(drawShapes).mock.lastCall ?? [];
    expect(scene?.button.x).toBeCloseTo(BUTTON.x);
    expect(scene?.button.y).toBeCloseTo(BUTTON.y);
    expect(scene?.button).toMatchObject({
      width: BUTTON.width,
      height: BUTTON.height,
    });
    const erased = paints.at(-1);
    const box = readBox();
    expect(erased?.x).toBeCloseTo(box.x + box.width / 2);

    const top = Math.min(...(erased?.points.map((point) => point.y) ?? []));
    expect(top).toBeCloseTo(box.y);
  });

  // In Safari the control goes on moving while the code of the same frame runs.
  it("spec 011, AC-7: a control that moves while the shapes are drawn is erased where it is at the end", () => {
    const { engine, paints } = createEngine();
    engine.play(createTarget().element, COMPLETE);
    vi.mocked(drawShapes).mockImplementationOnce(() => {
      matrix = MOVED;
    });

    drawNextFrame?.(START_MS + MIDDLE_MS);

    const erased = paints.at(-1);
    expect(erased?.globalCompositeOperation).toBe(ERASING);
    expect(erased?.x).toBeCloseTo(BUTTON.x + BUTTON.width / 2 + MOVED.e);
  });

  it("spec 011, AC-7: with the keyboard, the ring around the control is erased too, and with the mouse nothing changes", () => {
    const measureErased = (hasFocusRing: boolean) => {
      const { engine, paints } = createEngine();
      engine.play(createTarget({ hasFocusRing }).element, COMPLETE);
      drawNextFrame?.(START_MS + MIDDLE_MS);
      const points = paints.at(-1)?.points ?? [];
      const across = points.map((point) => point.x);
      const down = points.map((point) => point.y);
      return {
        left: Math.min(...across),
        right: Math.max(...across),
        top: Math.min(...down),
        bottom: Math.max(...down),
      };
    };
    const { x, y, width, height } = BUTTON;

    const pressed = measureErased(false);
    expect(pressed.left).toBeCloseTo(x);
    expect(pressed.right).toBeCloseTo(x + width);
    expect(pressed.top).toBeCloseTo(y);
    expect(pressed.bottom).toBeCloseTo(y + height);
    // The ring of globals.css: a gap of 3 px and a line of 3 px.
    const focused = measureErased(true);
    expect(focused.left).toBeCloseTo(x - 6);
    expect(focused.right).toBeCloseTo(x + width + 6);
    expect(focused.top).toBeCloseTo(y - 6);
    expect(focused.bottom).toBeCloseTo(y + height + 6);
  });

  it.each([
    { reason: "left the page", width: "" },
    { reason: "is hidden", width: "auto" },
  ])(
    "spec 011, AC-7: a control that $reason keeps its last place and its last shape",
    ({ width }) => {
      const { engine, paints } = createEngine();
      matrix = MOVED;
      engine.play(createTarget().element, COMPLETE);
      drawNextFrame?.(START_MS + MIDDLE_MS);
      const before = paints.at(-1);

      noBoxWidth = width;
      matrix = REST;
      drawNextFrame?.(START_MS + 2 * MIDDLE_MS);

      expect(before?.points.length).toBeGreaterThan(0);
      expect(paints.at(-1)).toEqual(before);
    },
  );

  it("spec 011, AC-7: between two drawings, only the control is erased again, where it is now", () => {
    const { engine, paints } = createEngine();
    engine.play(createTarget().element, COMPLETE);
    drawNextFrame?.(START_MS + MIDDLE_MS);
    const drawn = paints.length;
    vi.mocked(drawShapes).mockClear();

    matrix = MOVED;
    drawNextFrame?.(START_MS + MIDDLE_MS + FRAME_MS);

    expect(drawShapes).not.toHaveBeenCalled();
    const [erased, ...others] = paints.slice(drawn);
    expect(others).toEqual([]);
    expect(erased?.globalCompositeOperation).toBe(ERASING);
    expect(erased?.x).toBeCloseTo(BUTTON.x + BUTTON.width / 2 + MOVED.e);
  });

  it("spec 011, AC-7: between two drawings, a control that did not move is not erased again", () => {
    const { engine, paints } = createEngine();
    matrix = MOVED;
    engine.play(createTarget().element, COMPLETE);
    drawNextFrame?.(START_MS + MIDDLE_MS);
    const drawn = paints.length;

    // A new object each time, as in the browser.
    matrix = { ...MOVED };
    drawNextFrame?.(START_MS + MIDDLE_MS + FRAME_MS);
    expect(paints).toHaveLength(drawn);

    buttonDrop = 3;
    drawNextFrame?.(START_MS + MIDDLE_MS + 2 * FRAME_MS);
    drawNextFrame?.(START_MS + MIDDLE_MS + 2 * FRAME_MS + 1);
    expect(paints).toHaveLength(drawn + 1);
  });

  it("spec 011, AC-7: near the right edge, the next step runs half of the free space, for 0.62 s", () => {
    pageWidth = BUTTON.x + BUTTON.width + 6;
    const { engine } = createEngine();
    const { element, animate } = createTarget();

    engine.play(element, { kind: "next", word: "WHOOSH!" });

    const [frames, durationMs] = animate.mock.calls[0] ?? [];
    expect(frames?.[0]?.transform).toMatch(/^translateX\(3\.000px\)/);
    expect(durationMs).toBe(620);
  });

  it("spec 011, AC-3: a new reaction of the control stops the movement before it", () => {
    const { engine } = createEngine();
    const { element, animate, cancels } = createTarget();

    engine.play(element, { kind: "save", word: null });
    engine.play(element, { kind: "save", word: null });

    expect(animate).toHaveBeenCalledTimes(2);
    expect(cancels[0]).toHaveBeenCalledOnce();
    expect(cancels[1]).not.toHaveBeenCalled();
  });

  it("spec 011, AC-3: stop takes the movement and the flash away, of one control or of all", () => {
    const { engine } = createEngine();
    const [first, second] = [createTarget(), createTarget()];
    engine.play(first.element, COMPLETE);
    engine.play(second.element, COMPLETE);

    engine.stop(first.element);
    for (const cancel of first.cancels) expect(cancel).toHaveBeenCalledOnce();
    for (const cancel of second.cancels) expect(cancel).not.toHaveBeenCalled();

    engine.stop();
    expect(second.cancels).toHaveLength(2);
    for (const cancel of second.cancels) expect(cancel).toHaveBeenCalledOnce();
  });

  it("spec 011, AC-4: a control with a background of its own turns white, and its stroke does not", () => {
    const { engine } = createEngine();
    const { element, animate } = createTarget();

    engine.play(element, COMPLETE);

    const flash = {
      backgroundColor: "var(--color-foreground)",
      color: "var(--color-background)",
    };
    expect(animate).toHaveBeenLastCalledWith([flash, flash], FLASH_MS.complete);
    expect(readTones(0)?.base).toBe(PRODUCT);
  });

  // The last one is a product button with the mouse on it: white already.
  it.each(["rgba(0, 0, 0, 0)", "color(srgb 1 1 1 / 0)", PAPER_BACKGROUND])(
    "spec 011, AC-4: with the background %s, the stroke is white instead, and only while the flash lasts",
    (color) => {
      backgroundColor = color;
      const { engine } = createEngine();
      const { element, animate } = createTarget();

      engine.play(element, COMPLETE);

      expect(animate).toHaveBeenCalledOnce();
      expect(readTones(80)).toMatchObject({ base: PAPER, light: PAPER });
      // Sooner than the next of the 24 drawings a second.
      expect(readTones(FLASH_MS.complete)?.base).toBe(PRODUCT);
    },
  );

  it("spec 011, AC-4: a black background with no blue is still a background", () => {
    backgroundColor = "rgb(0, 0, 0)";
    const { engine } = createEngine();
    const { element, animate } = createTarget();

    engine.play(element, COMPLETE);

    expect(animate).toHaveBeenCalledTimes(2);
  });

  it("spec 011, AC-4: something small never turns its stroke white", () => {
    backgroundColor = "rgba(0, 0, 0, 0)";
    const { engine } = createEngine();

    engine.play(createTarget().element, { kind: "save", word: null });

    expect(readTones(0)?.base).toBe(PRODUCT);
  });
});
