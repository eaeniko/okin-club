import { clamp, easeOut, progress } from "./reaction-timing";
import {
  fillInked,
  noise,
  type Canvas,
  type Point,
  type ShapeScene,
} from "./shape-primitives";

// Where the brush is, from 0 (it lands) to 1 (it lifts), around the center of the control.
export type StrokePath = (part: number) => Point;

const RING = {
  startAngle: 2.5,
  sweep: 5.5,
  tilt: -0.13,
  // It opens while it turns, so its end does not meet its start.
  startScale: 0.93,
  opening: 0.2,
  shiftX: 3,
  shiftY: -2,
};
type Ring = Readonly<{ gap: number; flat?: number }>;

// The circle painted around the control in one go. It does not close, and it is not centered.
export function pathAround(
  { button }: ShapeScene,
  { gap, flat = 1 }: Ring,
): StrokePath {
  const across = Math.cos(RING.tilt);
  const down = Math.sin(RING.tilt);
  return (part) => {
    const angle = RING.startAngle + RING.sweep * part;
    const scale = RING.startScale + RING.opening * part;
    const ringX = Math.cos(angle) * (button.width / 2 + gap) * scale;
    const ringY = Math.sin(angle) * (button.height / 2 + gap * flat) * scale;
    return {
      x: ringX * across - ringY * down + RING.shiftX,
      y: ringX * down + ringY * across + RING.shiftY,
    };
  };
}

// How far under the control something small is painted.
export const UNDER_GAP = 11;
const LINE = { length: 1.12, bend: -5, bendTurn: 3, slope: 6 };

// One line under the control, like a tick under a finished item.
export function pathUnder({ button }: ShapeScene): StrokePath {
  return (part) => ({
    x: (part - 1 / 2) * button.width * LINE.length,
    y:
      button.height / 2 +
      UNDER_GAP +
      Math.sin(part * LINE.bendTurn) * LINE.bend +
      LINE.slope * (1 - part),
  });
}

// What is painted of a path: the paint starts at "from", and the brush is at "to".
type StrokeSpan = Readonly<{ from: number; to: number }>;
type StrokeTimes = Readonly<{ runS: number; dryStartS: number; dryS: number }>;

// The brush runs from the start of the reaction; later the paint leaves, from its first end to the last one.
export function spanStroke(
  time: number,
  { runS, dryStartS, dryS }: StrokeTimes,
): StrokeSpan {
  return {
    from: easeOut(progress(time, dryStartS, dryS)),
    to: easeOut(progress(time, 0, runS)),
  };
}

type Stroke = StrokeSpan &
  Readonly<{
    width: number;
    color: string;
    light: string;
    ink: string;
    seed: number;
  }>;

const SHORTEST_STROKE = 0.02;
const STROKE = {
  slices: 46,
  // How far ahead of a point the path is read, to know where it goes.
  ahead: 0.004,
  // The pressure of the hand: thin where the brush lands and lifts, and never the same in the middle.
  pressStart: 0.03,
  press: 0.94,
  roundness: 0.62,
  body: 0.55,
  swing: 0.45,
  swingSpeed: 2.6,
  swingStart: 0.5,
  // Its two ends, wherever they are at the moment.
  tail: 0.14,
  tip: 0.05,
  tipWidth: 0.12,
};
// Each edge of the paint, in parts of the width from the middle of the stroke, with its own roughness.
const EDGES = {
  left: { offset: 0.5, noise: 0 },
  right: { offset: -0.5, noise: 90 },
  lightInside: { offset: -0.06, noise: 30 },
  lightOutside: { offset: -0.38, noise: 50 },
};
const ROUGHNESS = { size: 0.2, steps: 60 };

function measureWidth(part: number, { from, to, width }: Stroke) {
  const press = clamp(part * STROKE.press + STROKE.pressStart, 0, 1);
  return (
    width *
    Math.sin(Math.PI * press) ** STROKE.roundness *
    (STROKE.body +
      STROKE.swing * Math.sin(part * STROKE.swingSpeed + STROKE.swingStart)) *
    Math.min(1, (part - from) / STROKE.tail) *
    Math.min(1, (to - part) / STROKE.tip + STROKE.tipWidth)
  );
}

type Slice = Readonly<{
  part: number;
  width: number;
  // A point across the stroke, in parts of its width from the middle.
  at: (offset: number) => Point;
}>;

function sliceStroke(path: StrokePath, stroke: Stroke): Slice[] {
  const { from, to } = stroke;
  return Array.from({ length: STROKE.slices + 1 }, (_, index) => {
    const part = from + ((to - from) * index) / STROKE.slices;
    const width = measureWidth(part, stroke);
    const point = path(part);
    const next = path(part + STROKE.ahead);
    const length = Math.hypot(next.x - point.x, next.y - point.y) || 1;
    return {
      part,
      width,
      at: (offset) => ({
        x: point.x - ((next.y - point.y) / length) * width * offset,
        y: point.y + ((next.x - point.x) / length) * width * offset,
      }),
    };
  });
}

function traceShape(path: Path2D, points: readonly Point[]) {
  for (const [index, { x, y }] of points.entries()) {
    if (index === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
}

type Edge = Readonly<{ offset: number; noise: number }>;

function traceBetween(
  slices: readonly Slice[],
  seed: number,
  [first, second]: readonly [Edge, Edge],
) {
  const trace = (edge: Edge) =>
    slices.map(({ part, at }) => {
      const step = Math.round(part * ROUGHNESS.steps);
      const chance = noise(seed, step + edge.noise);
      return at(edge.offset * (1 + (chance - 1 / 2) * ROUGHNESS.size));
    });
  const path = new Path2D();
  const back = trace(second);
  back.reverse();
  traceShape(path, [...trace(first), ...back]);
  return path;
}

const HAIRS = {
  count: 5,
  gap: 0.19,
  start: 0.52,
  startJitter: 0.3,
  line: 0.035,
  lineJitter: 0.05,
  // Where the stroke is thinner than this, a hair would fill it.
  thinnestStroke: 2,
};
const HAIR_NOISE = { start: 200, line: 210 };

// The brush runs dry at the end of the stroke, and its hairs show.
function drawDryHairs(
  ctx: Canvas,
  slices: readonly Slice[],
  { width, ink, seed }: Stroke,
) {
  ctx.strokeStyle = ink;
  for (let index = 0; index < HAIRS.count; index += 1) {
    const start =
      HAIRS.start + HAIRS.startJitter * noise(seed, index + HAIR_NOISE.start);
    const offset = (index - (HAIRS.count - 1) / 2) * HAIRS.gap;
    const points = slices
      .filter(
        (slice) => slice.part > start && slice.width > HAIRS.thinnestStroke,
      )
      .map(({ at }) => at(offset));
    const [first, ...others] = points;
    if (!first) continue;
    ctx.lineWidth =
      width *
      (HAIRS.line + HAIRS.lineJitter * noise(seed, index + HAIR_NOISE.line));
    ctx.beginPath();
    ctx.moveTo(first.x, first.y);
    for (const { x, y } of others) ctx.lineTo(x, y);
    ctx.stroke();
  }
}

// One stroke of a brush along a path. The paint stays where it was put.
export function drawStroke(ctx: Canvas, path: StrokePath, stroke: Stroke) {
  const { from, to, color, light, ink, seed } = stroke;
  if (to - from < SHORTEST_STROKE) return;
  const slices = sliceStroke(path, stroke);
  const { left, right, lightInside, lightOutside } = EDGES;
  fillInked(ctx, traceBetween(slices, seed, [left, right]), { color, ink });
  ctx.fillStyle = light;
  ctx.fill(traceBetween(slices, seed, [lightInside, lightOutside]));
  drawDryHairs(ctx, slices, stroke);
}

type WideStroke = StrokeSpan &
  Readonly<{ length: number; width: number; tilt: number; light: string }>;

const LOCKS = {
  fewest: 9,
  spacing: 7.5,
  slices: 10,
  shortest: 0.03,
  // The locks at the two sides of the brush start later and stop sooner.
  round: 3,
  roundness: 0.5,
  start: 0.05,
  startJitter: 0.05,
  dryJitter: 0.1,
  end: 0.7,
  endJitter: 0.3,
  endMiddle: 0.86,
  endEdge: 0.14,
  // Thicker than the space between them: they cover each other.
  thickness: 0.62,
  body: 0.72,
  bodyJitter: 0.7,
  bend: 0.16,
  tail: 0.05,
  tailWidth: 0.25,
  tip: 0.22,
  tipWidth: 0.08,
};
const LOCK_NOISE = { body: 900, end: 930 };
// The locks that catch the light: near one side, with a gap between them.
const LIT_LOCKS = { first: 2, end: 0.42, skipped: 4 };

function traceLock(
  { from, to, length, width }: WideStroke,
  seed: number,
  { index, count }: Readonly<{ index: number; count: number }>,
): Point[] {
  const chance = noise(seed, index + LOCK_NOISE.body);
  const endChance = noise(seed, index + LOCK_NOISE.end);
  const offset = (index + 1 / 2) / count - 1 / 2;
  const middle = 1 - (2 * Math.abs(offset)) ** LOCKS.round * LOCKS.roundness;
  const start = Math.max(
    from > 0 ? from + LOCKS.dryJitter * endChance : from,
    LOCKS.start * (1 - middle) + LOCKS.startJitter * chance,
  );
  const end = Math.min(
    to,
    (LOCKS.end + LOCKS.endJitter * endChance) *
      (LOCKS.endMiddle + LOCKS.endEdge * middle),
  );
  if (end - start < LOCKS.shortest) return [];
  const body =
    (width / count) *
    (LOCKS.body + LOCKS.bodyJitter * chance) *
    LOCKS.thickness;
  const trace = (side: number) =>
    Array.from({ length: LOCKS.slices + 1 }, (_, step) => {
      const part = start + ((end - start) * step) / LOCKS.slices;
      const thickness =
        body *
        Math.min(1, (part - start) / LOCKS.tail + LOCKS.tailWidth) *
        Math.min(1, (end - part) / LOCKS.tip + LOCKS.tipWidth);
      return {
        x: (part - 1 / 2) * length,
        y:
          offset * width -
          Math.sin(part * Math.PI) * width * LOCKS.bend +
          side * thickness,
      };
    });
  const back = trace(1);
  back.reverse();
  return [...trace(-1), ...back];
}

// A wide, flat brush dragged behind the control. Each lock of hair stops at a place of its own.
export function drawWideStroke(
  ctx: Canvas,
  { seed, tones }: ShapeScene,
  stroke: WideStroke,
) {
  if (stroke.to - stroke.from < SHORTEST_STROKE) return;
  const count = Math.max(
    LOCKS.fewest,
    Math.round(stroke.width / LOCKS.spacing),
  );
  const all = new Path2D();
  const lit = new Path2D();
  for (let index = 0; index < count; index += 1) {
    const lock = traceLock(stroke, seed, { index, count });
    if (lock.length === 0) continue;
    traceShape(all, lock);
    const { first, end, skipped } = LIT_LOCKS;
    if (index >= first && index < count * end && index !== skipped)
      traceShape(lit, lock);
  }
  ctx.save();
  ctx.rotate(stroke.tilt);
  fillInked(ctx, all, { color: tones.deep, ink: tones.ink });
  ctx.fillStyle = stroke.light;
  ctx.fill(lit);
  ctx.restore();
}
