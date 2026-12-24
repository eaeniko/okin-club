import type { StrokePath } from "./draw-brush";
import { progress } from "./reaction-timing";
import {
  fillCircle,
  fillInked,
  noise,
  type Canvas,
  type Point,
  type ShapeScene,
} from "./shape-primitives";

type Drop = Point &
  Readonly<{
    radius: number;
    // Where it goes, in radians: the tail points back.
    angle: number;
    tail: number;
    color: string;
    light: string;
    ink: string;
  }>;

// Sizes in parts of the radius, but the ones that end in "Radius" and the line.
const DROP = {
  smallestRadius: 0.8,
  line: 1.6,
  pull: 0.7,
  lightFromRadius: 3,
  lightLeft: 0.25,
  lightUp: 0.3,
  lightSize: 0.36,
};

// A drop of paint: round in front, with a tail that gets thin.
export function drawDrop(ctx: Canvas, drop: Drop) {
  const { x, y, radius, angle, tail, color, light, ink } = drop;
  if (radius < DROP.smallestRadius) return;
  const across = Math.cos(angle);
  const down = Math.sin(angle);
  const at = (ahead: number, aside: number) => ({
    x: x + across * ahead - down * aside,
    y: y + down * ahead + across * aside,
  });
  const end = at(-tail, 0);
  const side = at(0, radius);
  const pull = at(-radius, radius * DROP.pull);
  const otherPull = at(-radius, -radius * DROP.pull);
  const path = new Path2D();
  path.moveTo(end.x, end.y);
  path.quadraticCurveTo(pull.x, pull.y, side.x, side.y);
  path.arc(x, y, radius, angle + Math.PI / 2, angle - Math.PI / 2, true);
  path.quadraticCurveTo(otherPull.x, otherPull.y, end.x, end.y);
  path.closePath();
  fillInked(ctx, path, { color, ink, line: DROP.line });
  if (radius <= DROP.lightFromRadius) return;
  ctx.fillStyle = light;
  fillCircle(
    ctx,
    { x: x - radius * DROP.lightLeft, y: y - radius * DROP.lightUp },
    radius * DROP.lightSize,
  );
}

type Spray = Readonly<{
  path: StrokePath;
  count: number;
  // How long the brush takes to go through the path.
  runS: number;
  speed: number;
  size: number;
  lifeS: number;
  // The part of the path where the first drops leave.
  first?: number;
  // All of them go to the right, whatever the path does.
  isStraight?: boolean;
}>;
const SPRAY = {
  first: 0.2,
  startS: 0.04,
  // Never quite the end of the path, which the brush takes too long to reach.
  end: 0.98,
  ahead: 0.01,
  speed: 0.35,
  speedJitter: 0.8,
  flat: 0.7,
  awayX: 0.55,
  awayY: 0.5,
  jump: 40,
  // Half of the pull down, in pixels for each second squared.
  fall: 420,
  size: 0.35,
  sizeJitter: 1.1,
  leaveStart: 0.45,
  leave: 0.55,
  tail: 1.6,
  tailJitter: 3.4,
  // One drop in four is white.
  whiteEvery: 4,
};
const SPRAY_NOISE = { place: 20, speed: 44, size: 66 };

function findSpeed(
  { path, speed, isStraight = false }: Spray,
  part: number,
  chances: Readonly<{ speed: number; size: number }>,
): Point {
  const start = path(part);
  const next = isStraight
    ? { x: start.x + 1, y: start.y }
    : path(part + SPRAY.ahead);
  const length = Math.hypot(next.x - start.x, next.y - start.y) || 1;
  const away = Math.hypot(start.x, start.y) || 1;
  const run = speed * (SPRAY.speed + SPRAY.speedJitter * chances.speed);
  const push = (speed * chances.size) / away;
  return {
    x: ((next.x - start.x) / length) * run + start.x * push * SPRAY.awayX,
    y:
      ((next.y - start.y) / length) * run * SPRAY.flat +
      start.y * push * SPRAY.awayY -
      SPRAY.jump,
  };
}

// The drops leave the brush while it runs, in the direction it runs.
export function drawSpray(
  ctx: Canvas,
  { seed, tones }: ShapeScene,
  time: number,
  spray: Spray,
) {
  const { path, count, runS, size, lifeS, first = SPRAY.first } = spray;
  for (let index = 0; index < count; index += 1) {
    const chances = {
      speed: noise(seed, index + SPRAY_NOISE.speed),
      size: noise(seed, index + SPRAY_NOISE.size),
    };
    const chance = noise(seed, index + SPRAY_NOISE.place);
    const part = first + (1 - first) * Math.sqrt(chance);
    // The brush slows down along the path, and each drop leaves when it goes by.
    const age =
      time - SPRAY.startS - runS * (1 - Math.cbrt(1 - part * SPRAY.end));
    if (age <= 0) continue;
    const start = path(part);
    const speed = findSpeed(spray, part, chances);
    const isWhite = index % SPRAY.whiteEvery === 0;
    const leave = progress(age, lifeS * SPRAY.leaveStart, lifeS * SPRAY.leave);
    drawDrop(ctx, {
      x: start.x + speed.x * age,
      y: start.y + speed.y * age + SPRAY.fall * age ** 2,
      radius:
        size *
        (SPRAY.size + SPRAY.sizeJitter * chances.size ** 2) *
        (1 - leave),
      angle: Math.atan2(speed.y + 2 * SPRAY.fall * age, speed.x),
      tail:
        size *
        (SPRAY.tail + SPRAY.tailJitter * chances.speed) *
        (1 - progress(age, 0, lifeS)),
      color: isWhite ? tones.paper : tones.base,
      light: isWhite ? tones.smokeShade : tones.light,
      ink: tones.ink,
    });
  }
}

const RUNNING = {
  count: 4,
  startS: 0.08,
  gapS: 0.05,
  startX: -0.36,
  spacing: 0.24,
  startY: 6,
  speed: 20,
  // Half of the pull down, in pixels for each second squared.
  fall: 210,
  radius: 3.5,
  radiusJitter: 3,
  growPerSecond: 14,
  leaveStartS: 0.36,
  leaveS: 0.24,
  tail: 8,
  tailPerSecond: 34,
};
// The gray paint that is left under the control when a stroke is taken back: it runs down.
export function drawRunningDrops(
  ctx: Canvas,
  { button, seed, tones }: ShapeScene,
  time: number,
) {
  const drops = RUNNING;
  for (let index = 0; index < drops.count; index += 1) {
    const age = time - drops.startS - drops.gapS * index;
    if (age <= 0) continue;
    drawDrop(ctx, {
      x: button.width * (drops.startX + drops.spacing * index),
      y:
        button.height / 2 +
        drops.startY +
        drops.speed * age +
        drops.fall * age ** 2,
      radius:
        (drops.radius + drops.radiusJitter * noise(seed, index)) *
        Math.min(1, age * drops.growPerSecond) *
        (1 - progress(age, drops.leaveStartS, drops.leaveS)),
      angle: Math.PI / 2,
      tail: drops.tail + drops.tailPerSecond * age,
      color: tones.grayShade,
      light: tones.gray,
      ink: tones.ink,
    });
  }
}
