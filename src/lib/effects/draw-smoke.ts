import { clamp, easeOut, progress, scalePuff } from "./reaction-timing";
import {
  fillCircle,
  fillInked,
  FULL_TURN,
  INK_WIDTH,
  noise,
  type Canvas,
  type Point,
  type ReactionTones,
  type ShapeScene,
} from "./shape-primitives";

type Puff = Point & Readonly<{ radius: number; seed: number; turn: number }>;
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
  for (const lobe of lobes) {
    const lightX = lobe.x - lobe.radius * LIGHT.left;
    const lightY = lobe.y - lobe.radius * LIGHT.up;
    fillCircle(ctx, { x: lightX, y: lightY }, lobe.radius * LIGHT.size);
  }
  ctx.restore();
  if (radius < PUFF.foldFromRadius) return;
  ctx.lineWidth = line * PUFF.foldLine;
  ctx.strokeStyle = tones.smokeFold;
  drawFolds(ctx, puff);
}

type Clouds = Readonly<{
  count: number;
  // How far from the control they start and end.
  near: number;
  far: number;
  size: number;
  startS: number;
  holdS: number;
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
  size: 0.75,
  sizeJitter: 0.5,
  holdJitterS: 0.14,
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
  const { count, near, far, size, startS, holdS, lift } = clouds;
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
      holdS: holdS + CLOUDS.holdJitterS * chance,
    });
    const puff = {
      x: side * Math.cos(angle) * (button.width / 2 + reach),
      y:
        Math.sin(angle) * (button.height / 2 + reach * CLOUDS.flat) -
        lift * go ** 2,
      radius:
        size *
        (CLOUDS.largest - (CLOUDS.shrink * index) / count) *
        (CLOUDS.size + CLOUDS.sizeJitter * sizeChance) *
        scale,
      seed: seed + index,
      turn: side * (CLOUDS.turn + chance) * go,
    };
    drawPuff(ctx, puff, tones);
  }
}

const START_DUST = {
  count: 6,
  size: 20,
  startS: 0.02,
  gapS: 0.025,
  travelS: 0.62,
  growS: 0.2,
  holdS: 0.28,
  holdGapS: 0.05,
  leaveS: 0.36,
  inset: 8,
  near: 6,
  far: 20,
  farJitter: 62,
  spacing: 5,
  rows: 3,
  floor: 0.5,
  rowHeight: 0.34,
  rise: 6,
  riseJitter: 20,
  largest: 1.15,
  shrink: 0.14,
  sizeStart: 0.8,
  sizeJitter: 0.4,
  turn: -1.1,
};
const START_DUST_NOISE = { rise: 610, travel: 630 };

// Everything runs to the right, and the dust of the start stays behind.
export function drawStartDust(ctx: Canvas, scene: ShapeScene, time: number) {
  const { button, seed, tones } = scene;
  const dust = START_DUST;
  for (let index = 0; index < dust.count; index += 1) {
    const chance = noise(seed, index + START_DUST_NOISE.rise);
    const travelChance = noise(seed, index + START_DUST_NOISE.travel);
    const startS = dust.startS + dust.gapS * index;
    const go = easeOut(progress(time, startS, dust.travelS));
    const travel = dust.near + (dust.far + dust.farJitter * travelChance) * go;
    const rowY = dust.floor - dust.rowHeight * (index % dust.rows);
    const scale = scalePuff(time, {
      ...dust,
      startS,
      holdS: dust.holdS + dust.holdGapS * index,
    });
    const puff = {
      x: -button.width / 2 + dust.inset - travel - index * dust.spacing,
      y:
        button.height * rowY - (dust.rise + dust.riseJitter * chance) * go ** 2,
      radius:
        dust.size *
        (dust.largest - dust.shrink * index) *
        (dust.sizeStart + dust.sizeJitter * chance) *
        scale,
      seed: seed + index,
      turn: dust.turn * go,
    };
    drawPuff(ctx, puff, tones);
  }
}

const GROUND_DUST = {
  count: 9,
  // The numbers below are for a screen up to this wide; on a wider one the dust is larger, up to a limit.
  screenWidth: 760,
  largestScale: 1.7,
  waves: 4,
  waveGapS: 0.01,
  travelS: 0.75,
  growS: 0.2,
  holdS: 0.24,
  holdJitterS: 0.24,
  leaveS: 0.4,
  startX: -12,
  travel: 18,
  far: 165,
  farStart: 0.65,
  farJitter: 0.5,
  startY: -2,
  rise: 8,
  high: 64,
  highShrink: 34,
  lowness: 1.4,
  // One lump in three is large.
  largeEvery: 3,
  large: 37,
  largeShrink: 13,
  small: 17,
  smallJitter: 9,
  turn: 0.3,
  turnJitter: 1.2,
};
const GROUND_DUST_NOISE = { side: 20, travel: 700, height: 740, size: 780 };

function placeGroundPuff(
  seed: number,
  time: number,
  {
    side,
    index,
    scale,
  }: Readonly<{ side: number; index: number; scale: number }>,
): Puff {
  const dust = GROUND_DUST;
  const place = index + side * GROUND_DUST_NOISE.side;
  const chance = noise(seed, place + GROUND_DUST_NOISE.travel);
  const heightChance = noise(seed, place + GROUND_DUST_NOISE.height);
  const sizeChance = noise(seed, place + GROUND_DUST_NOISE.size);
  const far = index / (dust.count - 1);
  const startS = dust.waveGapS * (index % dust.waves);
  const go = easeOut(progress(time, startS, dust.travelS));
  const travel =
    dust.travel + dust.far * far * (dust.farStart + dust.farJitter * chance);
  const rise =
    dust.rise +
    (dust.high - dust.highShrink * far) * heightChance ** dust.lowness;
  const size =
    index % dust.largeEvery === 0
      ? dust.large - dust.largeShrink * far
      : dust.small + dust.smallJitter * sizeChance;
  const life = {
    ...dust,
    startS,
    holdS: dust.holdS + dust.holdJitterS * chance,
  };
  return {
    x: -side * (dust.startX + travel * go) * scale,
    y: -(dust.startY + rise * go) * scale,
    radius: size * scale * scalePuff(time, life),
    seed: seed + index,
    turn: -side * (dust.turn + dust.turnJitter * chance) * go,
  };
}

// The app hits the ground: the dust leaves the two bottom corners of the screen. Large lumps at the corner and
// behind, small ones ahead and at any height.
export function drawGroundDust(ctx: Canvas, scene: ShapeScene, time: number) {
  const { button, screen, seed, tones } = scene;
  const { count, screenWidth, largestScale } = GROUND_DUST;
  const scale = clamp(screen.width / screenWidth, 1, largestScale);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(
      (side < 0 ? 0 : screen.width) - (button.x + button.width / 2),
      screen.height - (button.y + button.height / 2),
    );
    for (let index = 0; index < count; index += 1)
      drawPuff(ctx, placeGroundPuff(seed, time, { side, index, scale }), tones);
    ctx.restore();
  }
}
