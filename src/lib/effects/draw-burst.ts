import {
  FULL_TURN,
  inkAndFill,
  noise,
  pointAround,
  THIN_INK_WIDTH,
  tracePolygon,
  type Canvas,
  type ShapeScene,
} from "./shape-primitives";
import { easeOut, popOut, progress } from "./reaction-timing";

const INK_WIDTH = 9;
const SPIKES = {
  fewest: 24,
  perPixel: 0.05,
  jitter: 0.45,
  turnPerSecond: 0.25,
  growS: 0.2,
};
type Spikes = Readonly<{ reach: number; base: number; fill: string }>;

export function drawSpikes(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  { reach, base, fill }: Spikes,
) {
  const grow = popOut(progress(time, 0, SPIKES.growS));
  const count =
    SPIKES.fewest + 2 * Math.round(scene.button.width * SPIKES.perPixel);
  const points = Array.from({ length: count }, (_, index) => {
    const isTip = index % 2 === 0;
    const length = isTip
      ? reach * (1 - SPIKES.jitter * noise(scene.seed, index))
      : base;
    const angle = (index / count) * FULL_TURN + time * SPIKES.turnPerSecond;
    return pointAround(scene, angle, length * grow);
  });
  ctx.globalAlpha = 1;
  ctx.lineWidth = INK_WIDTH;
  tracePolygon(ctx, points);
  inkAndFill(ctx, scene.colors.ink, fill);
}

const RAYS = {
  count: 12,
  near: 34,
  travel: 46,
  length: 30,
  width: 4,
  growS: 0.32,
  fadeStartS: 0.2,
  fadeS: 0.24,
};
export function drawRays(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  scale: number,
) {
  const grow = easeOut(progress(time, 0, RAYS.growS));
  ctx.globalAlpha = 1 - progress(time, RAYS.fadeStartS, RAYS.fadeS);
  ctx.strokeStyle = scene.colors.paper;
  ctx.lineWidth = RAYS.width;
  for (let index = 0; index < RAYS.count; index += 1) {
    const angle = ((index + noise(scene.seed, index)) / RAYS.count) * FULL_TURN;
    const near = (RAYS.near + RAYS.travel * grow) * scale;
    const start = pointAround(scene, angle, near);
    const end = pointAround(scene, angle, near + RAYS.length * scale * grow);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }
}

const SHARDS = {
  count: 9,
  distance: 16,
  speed: 210,
  size: 10,
  spin: 9,
  gravity: 760,
  spread: 2.6,
  fadeStartS: 0.45,
  fadeS: 0.3,
};
export function drawShards(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  scale: number,
) {
  ctx.globalAlpha = 1 - progress(time, SHARDS.fadeStartS, SHARDS.fadeS);
  ctx.lineWidth = THIN_INK_WIDTH;
  for (let index = 0; index < SHARDS.count; index += 1) {
    const chance = noise(scene.seed, index);
    const angle =
      -Math.PI / 2 + ((index + chance) / SHARDS.count - 1 / 2) * SHARDS.spread;
    const start = pointAround(scene, angle, SHARDS.distance);
    const travel = SHARDS.speed * (1 + chance) * time;
    const size = SHARDS.size * (1 + chance) * scale;
    ctx.save();
    ctx.translate(
      start.x + Math.cos(angle) * travel,
      start.y + Math.sin(angle) * travel + (SHARDS.gravity * time ** 2) / 2,
    );
    ctx.rotate(index + SHARDS.spin * (chance - 1 / 2) * time);
    tracePolygon(ctx, [
      { x: -size, y: size / 2 },
      { x: size, y: size / 2 },
      { x: size / 2, y: -size },
    ]);
    const { colors } = scene;
    inkAndFill(
      ctx,
      colors.ink,
      index % 2 === 0 ? colors.product : colors.shade,
    );
    ctx.restore();
  }
}

const FOCUS = {
  count: 44,
  near: 120,
  jitter: 80,
  travel: 160,
  halfWidth: 0.014,
  strength: 0.5,
  fadeStartS: 0.26,
  fadeS: 0.2,
};
// The lines of the whole screen that point to the button.
export function drawFocusLines(ctx: Canvas, scene: ShapeScene, time: number) {
  const far = Math.hypot(scene.screen.width, scene.screen.height);
  ctx.globalAlpha =
    FOCUS.strength * (1 - progress(time, FOCUS.fadeStartS, FOCUS.fadeS));
  ctx.fillStyle = scene.colors.paper;
  for (let index = 0; index < FOCUS.count; index += 1) {
    const chance = noise(scene.seed, index);
    const angle = ((index + chance) / FOCUS.count) * FULL_TURN;
    const near = FOCUS.near + FOCUS.jitter * chance + FOCUS.travel * time;
    const half = FOCUS.halfWidth * (1 / 2 + chance);
    tracePolygon(ctx, [
      pointAround(scene, angle, near),
      { x: Math.cos(angle - half) * far, y: Math.sin(angle - half) * far },
      { x: Math.cos(angle + half) * far, y: Math.sin(angle + half) * far },
    ]);
    ctx.fill();
  }
}
