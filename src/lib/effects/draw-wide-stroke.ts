import { SHORTEST_STROKE, traceShape, type StrokeSpan } from "./draw-brush";
import {
  INK_WIDTH,
  noise,
  type Canvas,
  type Point,
  type ShapeScene,
} from "./shape-primitives";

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
  // The line of ink, in parts of the widest place, where a lock is too thin for a whole one.
  thinLine: 0.38,
};
const LOCK_NOISE = { body: 900, end: 930 };
// The locks that catch the light: near one side, with a gap between them.
const LIT_LOCKS = { first: 2, end: 0.42, skipped: 4 };

type Lock = Readonly<{ shape: Point[]; line: number }>;

function traceLock(
  { from, to, length, width }: WideStroke,
  seed: number,
  { index, count }: Readonly<{ index: number; count: number }>,
): Lock | null {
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
  if (end - start < LOCKS.shortest) return null;
  const body =
    (width / count) *
    (LOCKS.body + LOCKS.bodyJitter * chance) *
    LOCKS.thickness;
  const slices = Array.from({ length: LOCKS.slices + 1 }, (_, step) => {
    const part = start + ((end - start) * step) / LOCKS.slices;
    const thickness =
      body *
      Math.min(1, (part - start) / LOCKS.tail + LOCKS.tailWidth) *
      Math.min(1, (end - part) / LOCKS.tip + LOCKS.tipWidth);
    return { part, thickness };
  });
  const trace = (side: number) =>
    slices.map(({ part, thickness }) => ({
      x: (part - 1 / 2) * length,
      y:
        offset * width -
        Math.sin(part * Math.PI) * width * LOCKS.bend +
        side * thickness,
    }));
  const back = trace(1);
  back.reverse();
  const widest = 2 * Math.max(...slices.map(({ thickness }) => thickness));
  return {
    shape: [...trace(-1), ...back],
    line: Math.min(INK_WIDTH, widest * LOCKS.thinLine),
  };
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
  ctx.save();
  ctx.rotate(stroke.tilt);
  ctx.strokeStyle = tones.ink;
  for (let index = 0; index < count; index += 1) {
    const lock = traceLock(stroke, seed, { index, count });
    if (!lock) continue;
    // The ink of every lock goes first, under the paint of them all. Each one leaves at a moment of its own, so each one has
    // its own line.
    const outline = new Path2D();
    traceShape(outline, lock.shape);
    ctx.lineWidth = lock.line * 2;
    ctx.stroke(outline);
    traceShape(all, lock.shape);
    const { first, end, skipped } = LIT_LOCKS;
    if (index >= first && index < count * end && index !== skipped)
      traceShape(lit, lock.shape);
  }
  ctx.fillStyle = tones.deep;
  ctx.fill(all);
  ctx.fillStyle = stroke.light;
  ctx.fill(lit);
  ctx.restore();
}
