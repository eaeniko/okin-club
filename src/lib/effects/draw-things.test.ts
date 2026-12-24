import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvasStandIn, PathStandIn } from "./canvas-stand-in";
import { drawShapes } from "./draw-shapes";
import { loadThings } from "./draw-things";
import { REACTION_LIVES_MS, type ReactionKind } from "./reaction-kinds";
import { createTones } from "./reaction-tones";
import type { ShapeScene } from "./shape-primitives";

const KINDS = Object.keys(REACTION_LIVES_MS) as ReactionKind[];
const FRAME_S = 1 / 24;
const UNLOCK_LIFE_S = REACTION_LIVES_MS.unlock / 1000;
const UNLOCK_TIMES_S = Array.from(
  { length: Math.floor(UNLOCK_LIFE_S / FRAME_S) },
  (_, step) => step * FRAME_S,
);

function createPicture(width: number) {
  return { width } as HTMLCanvasElement;
}
const POTION = createPicture(131);
const SHIELD = createPicture(131);
const NOT_THERE = createPicture(0);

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
  things: [POTION, SHIELD],
};

beforeEach(() => {
  vi.stubGlobal("Path2D", PathStandIn);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function paint(
  kind: ReactionKind,
  time: number,
  things: ShapeScene["things"] = SCENE.things,
) {
  const { ctx, paints } = createCanvasStandIn();
  drawShapes(ctx, kind, { ...SCENE, things }, time);
  return paints;
}

function paintThings(...args: Parameters<typeof paint>) {
  return paint(...args).filter(({ call }) => call === "drawImage");
}

type Paint = ReturnType<typeof paint>[number];

function measureSide({ points: [start, end] }: Paint) {
  if (!start || !end) throw new Error("No picture");
  return Math.hypot(end.x - start.x, end.y - start.y);
}

describe("the things in the air", () => {
  it("spec 011, AC-6: nine fly in unlock, the two in turns, over all the paint", () => {
    const paints = paint("unlock", 0.3);
    const things = paints.slice(-9);

    expect(things.map(({ picture }) => picture)).toEqual(
      Array.from({ length: 9 }, (_, index) =>
        index % 2 === 0 ? POTION : SHIELD,
      ),
    );
    expect(paintThings("unlock", 0.3)).toHaveLength(9);
  });

  it("spec 011, AC-6: the near ones are larger", () => {
    const sides = paintThings("unlock", 0.5).map(measureSide);
    const near = [1, 5].map((index) => sides[index] ?? 0);
    const far = sides.filter((_, index) => index % 4 !== 1);

    // The smallest and the largest of each: 26 to 42 px, and 1.55 times that.
    expect(Math.min(...near)).toBeGreaterThanOrEqual(26 * 1.55);
    expect(Math.min(...far)).toBeGreaterThanOrEqual(26);
    expect(Math.max(...far)).toBeLessThanOrEqual(42);
  });

  it("spec 011, AC-6: they go up from the control to all the width, and then fall", () => {
    const measure = (time: number) => {
      const things = paintThings("unlock", time);
      const across = things.map((thing) => thing.x);
      return {
        width: Math.max(...across) - Math.min(...across),
        height: things.reduce((sum, thing) => sum + thing.y, 0) / things.length,
      };
    };
    const [start, top, end] = [measure(0.08), measure(0.42), measure(1)];

    expect(top.height).toBeLessThan(start.height - 50);
    expect(end.height).toBeGreaterThan(top.height + 50);
    expect(top.width).toBeGreaterThan(start.width);
    expect(end.width).toBeGreaterThan(top.width);
  });

  it("spec 011, AC-6: a picture that did not arrive is never drawn, and the other one takes its place", () => {
    for (const time of UNLOCK_TIMES_S)
      expect(paintThings("unlock", time, [NOT_THERE, NOT_THERE])).toEqual([]);

    const pictures = paintThings("unlock", 0.3, [NOT_THERE, SHIELD]).map(
      ({ picture }) => picture,
    );
    expect(pictures).toEqual(Array.from({ length: 9 }, () => SHIELD));
  });

  it("spec 011, AC-6: without them, the rest of the drawing is the same", () => {
    const others = paint("unlock", 0.3).filter(
      ({ call }) => call !== "drawImage",
    );

    expect(others.length).toBeGreaterThan(0);
    expect(paint("unlock", 0.3, [])).toEqual(others);
  });

  it.each(KINDS.filter((kind) => kind !== "unlock"))(
    "spec 011, AC-6: %s never throws them",
    (kind) => {
      for (const time of UNLOCK_TIMES_S)
        expect(paintThings(kind, time)).toEqual([]);
    },
  );

  it("spec 011, AC-5: they never fade, and leave by getting smaller before the end", () => {
    for (const time of UNLOCK_TIMES_S)
      for (const thing of paintThings("unlock", time))
        expect(thing).toMatchObject({
          globalAlpha: 1,
          globalCompositeOperation: "source-over",
        });
    const [whole, leaving] = [0.9, 1.2].map((time) =>
      paintThings("unlock", time).map(measureSide),
    );

    expect(leaving).toHaveLength(9);
    for (const [index, side] of (leaving ?? []).entries())
      expect(side).toBeLessThan(whole?.[index] ?? 0);
    expect(paintThings("unlock", UNLOCK_LIFE_S - FRAME_S)).toEqual([]);
  });
});

describe("loadThings", () => {
  // What the page does with the two pictures: asks for them, and copies the ones that arrive.
  function loadStandIns() {
    const requests: { src: string; arrive: () => void }[] = [];
    const drawImage = vi.fn();
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        arrive = () => undefined;
        constructor() {
          requests.push(this);
        }
        addEventListener(type: string, listener: () => undefined) {
          if (type === "load") this.arrive = listener;
        }
      },
    );
    vi.stubGlobal("document", {
      createElement: () => ({
        width: 300,
        height: 150,
        getContext: () => ({ drawImage }),
      }),
    });
    return { things: loadThings("forum"), requests, drawImage };
  }

  it("spec 011, AC-6: only the two files of the app are asked for", () => {
    const { requests } = loadStandIns();

    expect(requests.map(({ src }) => src)).toEqual([
      "/drawings/forum-0.svg",
      "/drawings/forum-1.svg",
    ]);
  });

  it("spec 011, AC-6: a picture is copied once, when it arrives, and until then it has no size", () => {
    const { things, requests, drawImage } = loadStandIns();
    expect(things.map(({ width }) => width)).toEqual([0, 0]);
    expect(drawImage).not.toHaveBeenCalled();

    requests[1]?.arrive();

    // The largest one in the air, 65.1 px, on a screen with two pixels for each.
    expect(things.map(({ width, height }) => [width, height])).toEqual([
      [0, 0],
      [131, 131],
    ]);
    expect(drawImage.mock.calls).toEqual([[requests[1], 0, 0, 131, 131]]);
  });
});
