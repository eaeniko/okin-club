import {
  drawStroke,
  pathAround,
  pathUnder,
  spanStroke,
  UNDER_GAP,
  type StrokePath,
} from "./draw-brush";
import { drawRunningDrops, drawSpray } from "./draw-drops";
import { drawGroundDust, drawStartDust } from "./draw-dust";
import { drawClouds, drawSavePuff, drawUndoPuffs } from "./draw-smoke";
import { drawThings } from "./draw-things";
import { drawWideStroke } from "./draw-wide-stroke";
import type { ReactionKind } from "./reaction-kinds";
import { easeOut, progress } from "./reaction-timing";
import type { Canvas, ShapeScene } from "./shape-primitives";

const SAVE = {
  stroke: { runS: 0.16, dryStartS: 0.22, dryS: 0.32 },
  width: 13,
  spray: { count: 5, runS: 0.16, speed: 170, size: 5, lifeS: 0.42, first: 0.7 },
};
function drawSave(ctx: Canvas, scene: ShapeScene, time: number) {
  const { button, tones, seed } = scene;
  const line = pathUnder(scene);
  drawStroke(ctx, line, {
    ...spanStroke(time, SAVE.stroke),
    width: SAVE.width,
    color: tones.base,
    light: tones.light,
    ink: tones.ink,
    seed,
  });
  // The drops leave a straight line, not the bent one of the brush.
  const path: StrokePath = (part) => ({
    x: line(part).x,
    y: button.height / 2 + UNDER_GAP,
  });
  drawSpray(ctx, scene, time, { ...SAVE.spray, path });
  drawSavePuff(ctx, scene, time);
}

// A stroke around the control, with the smoke behind it and the drops that leave it.
const COMPLETE = {
  clouds: {
    count: 6,
    near: 14,
    far: 62,
    size: 20,
    startS: 0.03,
    leaveStartS: 0.28,
    lift: 14,
  },
  ring: { gap: 34 },
  stroke: { runS: 0.22, dryStartS: 0.32, dryS: 0.46 },
  width: 27,
  spray: { count: 16, runS: 0.22, speed: 270, size: 8, lifeS: 0.62 },
};
const UNLOCK = {
  clouds: {
    count: 11,
    near: 26,
    far: 126,
    size: 31,
    startS: 0.05,
    leaveStartS: 0.4,
    lift: 24,
  },
  ring: { gap: 46, flat: 0.86 },
  stroke: { runS: 0.2, dryStartS: 0.4, dryS: 0.5 },
  width: 36,
  spray: {
    count: 20,
    runS: 0.2,
    speed: 430,
    size: 11,
    lifeS: 0.85,
    first: 0.05,
  },
};

function drawBurst(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  burst: typeof COMPLETE | typeof UNLOCK,
) {
  const { tones, seed } = scene;
  const path = pathAround(scene, burst.ring);
  drawClouds(ctx, scene, time, burst.clouds);
  drawStroke(ctx, path, {
    ...spanStroke(time, burst.stroke),
    width: burst.width,
    color: tones.base,
    light: tones.light,
    ink: tones.ink,
    seed,
  });
  drawSpray(ctx, scene, time, { ...burst.spray, path });
}

const UNLOCK_WIDE = {
  stroke: { runS: 0.17, dryStartS: 0.3, dryS: 0.42 },
  overflow: 330,
  width: 128,
  tilt: -0.1,
};

function drawUnlock(ctx: Canvas, scene: ShapeScene, time: number) {
  const { stroke, overflow, width, tilt } = UNLOCK_WIDE;
  drawWideStroke(ctx, scene, {
    ...spanStroke(time, stroke),
    length: scene.button.width + overflow,
    width,
    tilt,
    light: scene.tones.base,
  });
  drawBurst(ctx, scene, time, UNLOCK);
  drawThings(ctx, scene, time);
}

const NEXT = {
  stroke: { runS: 0.2, dryStartS: 0.2, dryS: 0.4 },
  overflow: 250,
  extraWidth: 38,
  tilt: -0.035,
  spray: {
    count: 13,
    runS: 0.2,
    speed: 430,
    size: 8,
    lifeS: 0.5,
    first: 0.4,
    isStraight: true,
  },
  // The drops leave from any height of the stroke.
  sprayLength: 0.9,
  sprayHeight: 0.62,
  sprayTurn: 37,
};

function drawNext(ctx: Canvas, scene: ShapeScene, time: number) {
  const { button, tones } = scene;
  const length = button.width + NEXT.overflow;
  drawWideStroke(ctx, scene, {
    ...spanStroke(time, NEXT.stroke),
    length,
    width: button.height + NEXT.extraWidth,
    tilt: NEXT.tilt,
    light: tones.stroke,
  });
  const path: StrokePath = (part) => ({
    x: (part - 1 / 2) * length * NEXT.sprayLength,
    y: Math.sin(part * NEXT.sprayTurn) * button.height * NEXT.sprayHeight,
  });
  drawSpray(ctx, scene, time, { ...NEXT.spray, path });
  drawStartDust(ctx, scene, time);
}

const UNDO = { ring: { gap: 26 }, width: 20, backStartS: 0.04, backS: 0.42 };
// The stroke is taken back, and the paint that was left runs down.
function drawUndo(ctx: Canvas, scene: ShapeScene, time: number) {
  const { tones, seed } = scene;
  drawStroke(ctx, pathAround(scene, UNDO.ring), {
    from: 0,
    to: 1 - easeOut(progress(time, UNDO.backStartS, UNDO.backS)),
    width: UNDO.width,
    color: tones.grayShade,
    light: tones.gray,
    ink: tones.ink,
    seed,
  });
  drawRunningDrops(ctx, scene, time);
  drawUndoPuffs(ctx, scene, time);
}

const SHAPES: Record<
  ReactionKind,
  (ctx: Canvas, scene: ShapeScene, time: number) => void
> = {
  complete(ctx, scene, time) {
    drawBurst(ctx, scene, time, COMPLETE);
  },
  unlock: drawUnlock,
  save: drawSave,
  next: drawNext,
  undo: drawUndo,
  land: drawGroundDust,
};

function atButton(
  ctx: Canvas,
  { button }: Pick<ShapeScene, "button">,
  draw: () => void,
) {
  ctx.save();
  ctx.translate(button.x + button.width / 2, button.y + button.height / 2);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  draw();
  ctx.restore();
}

export function drawShapes(
  ctx: Canvas,
  kind: ReactionKind,
  scene: ShapeScene,
  time: number,
) {
  atButton(ctx, scene, () => {
    SHAPES[kind](ctx, scene, time);
  });
}

type ErasedButton = Pick<ShapeScene, "button" | "cornerRadius"> &
  // How far the ring of the focus goes out of the button.
  Readonly<{ ringPx: number }>;

// The canvas is over the page: with the shape of the button erased, the drawing looks like it comes from behind. The matrix
// is the movement the button has at that moment.
export function eraseButton(
  ctx: Canvas,
  erased: ErasedButton,
  matrix: DOMMatrix,
) {
  const { button, cornerRadius, ringPx } = erased;
  const width = button.width + 2 * ringPx;
  const height = button.height + 2 * ringPx;
  const radius = cornerRadius + ringPx;
  atButton(ctx, erased, () => {
    ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, radius);
    ctx.fill();
  });
}
