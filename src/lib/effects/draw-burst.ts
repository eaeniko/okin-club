import {
  fillCircle,
  FULL_TURN,
  noise,
  pointAround,
  THIN_INK_WIDTH,
  type Canvas,
  type ShapeScene,
} from "./shape-primitives";
import { easeOut, popOut, progress } from "./reaction-timing";

// Round shapes only, each in one flat color (spec 010, AC-6).
const CLOUD = {
  spacing: 26,
  fewest: 9,
  jitter: 0.35,
  swellPerSecond: 0.16,
  growS: 0.24,
  gapS: 0.008,
};
type Cloud = Readonly<{ radius: number; distance: number }>;

// A cloud that swells from behind the button: circles all around it, with one line around them all.
export function drawCloud(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  { radius, distance }: Cloud,
) {
  const { button, colors, seed } = scene;
  const around = 2 * (button.width + button.height);
  const count = Math.max(CLOUD.fewest, Math.round(around / CLOUD.spacing));
  const puffs = Array.from({ length: count }, (_, index) => {
    const grow = popOut(progress(time, index * CLOUD.gapS, CLOUD.growS));
    const size = 1 - CLOUD.jitter * noise(seed, index);
    return {
      center: pointAround(scene, (index / count) * FULL_TURN, distance * grow),
      radius: radius * size * grow * (1 + CLOUD.swellPerSecond * time),
    };
  });
  ctx.globalAlpha = 1;
  // The line first, under every circle: it only shows around the whole cloud.
  ctx.fillStyle = colors.ink;
  for (const puff of puffs)
    fillCircle(ctx, puff.center, puff.radius + THIN_INK_WIDTH / 2);
  ctx.fillStyle = colors.product;
  for (const puff of puffs) fillCircle(ctx, puff.center, puff.radius);
}

const RINGS = { near: 6, travel: 44, width: 9, growS: 0.46, gapS: 0.11 };
type Rings = Readonly<{ count: number; scale: number }>;

// The shape of the button itself, going away from it like a wave and getting thinner.
export function drawRings(
  ctx: Canvas,
  { button, cornerRadius, colors }: ShapeScene,
  time: number,
  { count, scale }: Rings,
) {
  ctx.globalAlpha = 1;
  for (let index = 0; index < count; index += 1) {
    const part = progress(time, index * RINGS.gapS, RINGS.growS);
    if (part <= 0 || part >= 1) continue;
    const gap = (RINGS.near + RINGS.travel * easeOut(part)) * scale;
    ctx.lineWidth = RINGS.width * (1 - part);
    ctx.strokeStyle = index % 2 === 0 ? colors.paper : colors.product;
    ctx.beginPath();
    ctx.roundRect(
      -button.width / 2 - gap,
      -button.height / 2 - gap,
      button.width + 2 * gap,
      button.height + 2 * gap,
      cornerRadius + gap,
    );
    ctx.stroke();
  }
}

const DROPS = {
  distance: 10,
  speed: 190,
  radius: 6,
  gravity: 560,
  shrinkStartS: 0.28,
  shrinkS: 0.42,
};
type Drops = Readonly<{ count: number; scale: number }>;

// Drops thrown to every side: they fall, and get smaller instead of fading.
export function drawDrops(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  { count, scale }: Drops,
) {
  const { colors, seed } = scene;
  const size = 1 - progress(time, DROPS.shrinkStartS, DROPS.shrinkS);
  ctx.globalAlpha = 1;
  for (let index = 0; index < count; index += 1) {
    const chance = noise(seed, index);
    const angle = ((index + chance) / count) * FULL_TURN;
    const start = pointAround(scene, angle, DROPS.distance);
    const travel = DROPS.speed * scale * (1 / 2 + chance) * time;
    ctx.fillStyle = index % 2 === 0 ? colors.product : colors.paper;
    fillCircle(
      ctx,
      {
        x: start.x + Math.cos(angle) * travel,
        y: start.y + Math.sin(angle) * travel + (DROPS.gravity * time ** 2) / 2,
      },
      DROPS.radius * scale * (1 / 2 + chance) * size,
    );
  }
}
