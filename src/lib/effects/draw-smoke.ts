import { easeOut, progress, snapOut } from "./reaction-timing";
import {
  fillInked,
  FULL_TURN,
  INK_WIDTH,
  noise,
  type Canvas,
  type Point,
  type ReactionTones,
  type ShapeScene,
} from "./shape-primitives";

export type Puff = Point &
  Readonly<{ radius: number; seed: number; turn: number }>;
type SmokeTones = Pick<
  ReactionTones,
  "ink" | "smoke" | "smokeShade" | "smokeFold"
>;

// Sizes and places in parts of the radius of the puff. Angles in radians.
const PUFF = {
  smallestRadius: 1.2,
  thinLine: 0.2,
  lobeSize: 0.92,
  lobeJitter: 0.16,
  foldFromRadius: 9,
  foldLine: 0.7,
};
const LOBES = [
  { x: 0, y: 0, size: 0.78 },
  { x: -0.62, y: 0.12, size: 0.56 },
  { x: 0.6, y: 0.16, size: 0.54 },
  { x: -0.24, y: -0.5, size: 0.58 },
  { x: 0.4, y: -0.42, size: 0.5 },
  { x: 0.06, y: 0.46, size: 0.52 },
];
const LIGHT = { left: 0.24, up: 0.3, size: 0.84 };
const FOLDS = [
  { x: -0.1, y: 0.02, size: 0.34, start: 0.3, end: 2.1 },
  { x: 0.42, y: -0.02, size: 0.2, start: 0, end: 1.7 },
];

type Lobe = Point & Readonly<{ radius: number }>;

function placeLobes({ x, y, radius, seed, turn }: Puff): Lobe[] {
  const across = Math.cos(turn);
  const down = Math.sin(turn);
  return LOBES.map((lobe, index) => ({
    x: x + (lobe.x * across - lobe.y * down) * radius,
    y: y + (lobe.x * down + lobe.y * across) * radius,
    radius:
      lobe.size *
      radius *
      (PUFF.lobeSize + PUFF.lobeJitter * noise(seed, index)),
  }));
}

function drawFolds(ctx: Canvas, { x, y, radius }: Puff) {
  for (const fold of FOLDS) {
    ctx.beginPath();
    ctx.arc(
      x + radius * fold.x,
      y + radius * fold.y,
      radius * fold.size,
      fold.start,
      fold.end,
    );
    ctx.stroke();
  }
}

// A lump of smoke: round lobes with a light side, a dark side and one line around them all.
export function drawPuff(ctx: Canvas, puff: Puff, tones: SmokeTones) {
  const { radius } = puff;
  if (radius < PUFF.smallestRadius) return;
  const lobes = placeLobes(puff);
  const line = Math.min(INK_WIDTH, radius * PUFF.thinLine);
  const path = new Path2D();
  for (const lobe of lobes) {
    path.moveTo(lobe.x + lobe.radius, lobe.y);
    path.arc(lobe.x, lobe.y, lobe.radius, 0, FULL_TURN);
  }
  fillInked(ctx, path, { color: tones.smokeShade, ink: tones.ink, line });
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = tones.smoke;
  ctx.beginPath();
  for (const lobe of lobes) {
    const lightX = lobe.x - lobe.radius * LIGHT.left;
    const lightY = lobe.y - lobe.radius * LIGHT.up;
    const lightRadius = lobe.radius * LIGHT.size;
    ctx.moveTo(lightX + lightRadius, lightY);
    ctx.arc(lightX, lightY, lightRadius, 0, FULL_TURN);
  }
  ctx.fill();
  ctx.restore();
  if (radius < PUFF.foldFromRadius) return;
  ctx.lineWidth = line * PUFF.foldLine;
  ctx.strokeStyle = tones.smokeFold;
  drawFolds(ctx, puff);
}

type PuffTimes = Readonly<{
  startS: number;
  growS: number;
  leaveStartS: number;
  leaveS: number;
}>;

// How large a lump of smoke is, in parts of its size: out at once, and later smaller until it is gone.
export function scalePuff(
  time: number,
  { startS, growS, leaveStartS, leaveS }: PuffTimes,
) {
  const grow = snapOut(progress(time, startS, growS));
  return grow * (1 - progress(time, leaveStartS, leaveS));
}

type Clouds = Readonly<{
  count: number;
  // How far from the control they start and end.
  near: number;
  far: number;
  size: number;
  startS: number;
  leaveStartS: number;
  lift: number;
}>;
const CLOUDS = {
  // Half of them goes to each side, from a little above the control to a little below it.
  arcStart: 0.75,
  arcLength: 1.75,
  angleJitter: 0.8,
  travelS: 0.7,
  reach: 0.35,
  reachJitter: 0.65,
  flat: 0.85,
  growS: 0.2,
  largest: 1.3,
  shrink: 0.8,
  sizeFactor: 0.75,
  sizeJitter: 0.5,
  leaveJitterS: 0.14,
  leaveS: 0.42,
  turn: 0.4,
};
const CLOUD_NOISE = { angle: 810, reach: 830, size: 850 };

// Smoke thrown to all sides, in lumps of very different sizes. The large ones are behind.
export function drawClouds(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  clouds: Clouds,
) {
  const { button, seed, tones } = scene;
  const { count, near, far, size, startS, leaveStartS, lift } = clouds;
  const go = easeOut(progress(time, startS, CLOUDS.travelS));
  for (let index = 0; index < count; index += 1) {
    const chance = noise(seed, index + CLOUD_NOISE.angle);
    const reachChance = noise(seed, index + CLOUD_NOISE.reach);
    const sizeChance = noise(seed, index + CLOUD_NOISE.size);
    const side = index % 2 === 0 ? -1 : 1;
    const row =
      (Math.floor(index / 2) + chance * CLOUDS.angleJitter) / (count / 2);
    const angle = CLOUDS.arcLength * row - CLOUDS.arcStart;
    const reach =
      near +
      (far - near) * (CLOUDS.reach + CLOUDS.reachJitter * reachChance) * go;
    const scale = scalePuff(time, {
      ...CLOUDS,
      startS,
      leaveStartS: leaveStartS + CLOUDS.leaveJitterS * chance,
    });
    const puff = {
      x: side * Math.cos(angle) * (button.width / 2 + reach),
      y:
        Math.sin(angle) * (button.height / 2 + reach * CLOUDS.flat) -
        lift * go ** 2,
      radius:
        size *
        (CLOUDS.largest - (CLOUDS.shrink * index) / count) *
        (CLOUDS.sizeFactor + CLOUDS.sizeJitter * sizeChance) *
        scale,
      seed: seed + index,
      turn: side * (CLOUDS.turn + chance) * go,
    };
    drawPuff(ctx, puff, tones);
  }
}

const SAVE_PUFF = {
  startX: 0.46,
  startY: 8,
  left: 16,
  up: 6,
  radius: 12,
  travelStartS: 0.05,
  travelS: 0.45,
  startS: 0.04,
  growS: 0.18,
  leaveStartS: 0.22,
  leaveS: 0.32,
  turn: -0.6,
};

export function drawSavePuff(
  ctx: Canvas,
  { button, seed, tones }: ShapeScene,
  time: number,
) {
  const puff = SAVE_PUFF;
  const go = easeOut(progress(time, puff.travelStartS, puff.travelS));
  drawPuff(
    ctx,
    {
      x: -button.width * puff.startX - puff.left * go,
      y: button.height / 2 + puff.startY - puff.up * go,
      radius: puff.radius * scalePuff(time, puff),
      seed,
      turn: puff.turn * go,
    },
    tones,
  );
}

const UNDO_PUFFS = {
  count: 3,
  startS: 0.2,
  gapS: 0.07,
  lifeS: 0.54,
  startX: 0.42,
  spacing: 0.08,
  left: 8,
  leftStep: 14,
  startY: 0.3,
  up: 20,
  upStep: 6,
  radius: 17,
  radiusStep: 4,
  growSpeed: 2.6,
  leaveStart: 0.45,
  leave: 0.55,
  turn: -1.4,
};

// The gray breath of something taken back.
export function drawUndoPuffs(
  ctx: Canvas,
  { button, seed, tones }: ShapeScene,
  time: number,
) {
  const puffs = UNDO_PUFFS;
  const smoke = {
    ink: tones.ink,
    smoke: tones.gray,
    smokeShade: tones.grayShade,
    smokeFold: tones.grayFold,
  };
  for (let index = 0; index < puffs.count; index += 1) {
    const startS = puffs.startS + puffs.gapS * index;
    const part = progress(time, startS, puffs.lifeS);
    const puff = {
      x:
        -button.width * (puffs.startX + puffs.spacing * index) -
        (puffs.left + puffs.leftStep * index) * part,
      y:
        button.height * puffs.startY -
        (puffs.up - puffs.upStep * index) * easeOut(part),
      radius:
        (puffs.radius - puffs.radiusStep * index) *
        snapOut(part * puffs.growSpeed) *
        (1 - progress(part, puffs.leaveStart, puffs.leave)),
      seed: seed + index,
      turn: puffs.turn * part,
    };
    drawPuff(ctx, puff, smoke);
  }
}
