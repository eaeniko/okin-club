import { drawPuff, scalePuff, type Puff } from "./draw-smoke";
import { clamp, easeOut, progress } from "./reaction-timing";
import { noise, type Canvas, type ShapeScene } from "./shape-primitives";

const START_DUST = {
  count: 6,
  size: 20,
  startS: 0.02,
  gapS: 0.025,
  travelS: 0.62,
  growS: 0.2,
  leaveStartS: 0.28,
  leaveGapS: 0.05,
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
      leaveStartS: dust.leaveStartS + dust.leaveGapS * index,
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
  leaveStartS: 0.24,
  leaveJitterS: 0.24,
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
    leaveStartS: dust.leaveStartS + dust.leaveJitterS * chance,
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
