import type { AppId } from "@/lib/app-ids";
import { DRAWING_ORDERS, drawingFile } from "@/lib/drawing-files";
import { progress } from "./reaction-timing";
import { noise, type Canvas, type ShapeScene } from "./shape-primitives";

// Lengths in pixels, angles in radians.
const THINGS = {
  count: 9,
  // They leave the control in three groups.
  groups: 3,
  gapS: 0.02,
  // Some of them are nearer to the eye: larger, wider and not so high.
  nearEvery: 4,
  nearFirst: 1,
  nearScale: 1.55,
  nearSpeed: 0.92,
  // Up and to the sides, in pixels a second.
  speed: 430,
  speedJitter: 190,
  spread: 470,
  // The part of the control's width that they leave from.
  startWidth: 0.7,
  // Half of the pull down, in pixels for each second squared.
  fall: 600,
  size: 26,
  sizeJitter: 16,
  smallestSize: 1,
  popPerSecond: 16,
  startSize: 0.45,
  growPerSecond: 4,
  leaveStartS: 1.02,
  leaveS: 0.3,
  tilt: 2,
  turnSpeed: 9,
};
const THING_NOISE = { size: 300, speed: 330 };

// The largest one in the air, on a screen with two pixels for each one of the page (the engine draws no more than that).
const COPY_DENSITY = 2;
const COPY_PX = Math.ceil(
  (THINGS.size + THINGS.sizeJitter) * THINGS.nearScale * COPY_DENSITY,
);

// Asks for the two drawings of the app. They arrive when they arrive: a reaction never waits for them. A drawing is made of
// lines, and the browser draws them all again each time: nine times in one drawing of the reaction (10.7 ms with the CPU slowed 6 times, and
// 2.3 ms with a copy in pixels, made once when the file arrives). Until then the copy has no size.
export function loadThings(app: AppId): readonly HTMLCanvasElement[] {
  return DRAWING_ORDERS.map((order) => {
    const copy = document.createElement("canvas");
    copy.width = 0;
    copy.height = 0;
    const picture = new Image();
    picture.addEventListener("load", () => {
      copy.width = COPY_PX;
      copy.height = COPY_PX;
      copy.getContext("2d")?.drawImage(picture, 0, 0, COPY_PX, COPY_PX);
    });
    picture.src = drawingFile(app, order);
    return copy;
  });
}

// Out small, larger as they come closer, and smaller again until they are gone.
function scaleThing(age: number) {
  const { startSize, growPerSecond, popPerSecond } = THINGS;
  const grow = startSize + (1 - startSize) * Math.min(1, age * growPerSecond);
  const leave = progress(age, THINGS.leaveStartS, THINGS.leaveS);
  return grow * Math.min(1, age * popPerSecond) * (1 - leave);
}

function placeThing({ button, seed }: ShapeScene, index: number, age: number) {
  const sizeChance = noise(seed, index + THING_NOISE.size);
  const speedChance = noise(seed, index + THING_NOISE.speed);
  const isNear = index % THINGS.nearEvery === THINGS.nearFirst;
  const near = isNear ? THINGS.nearScale : 1;
  const up =
    (THINGS.speed + THINGS.speedJitter * speedChance) *
    (isNear ? THINGS.nearSpeed : 1);
  const lane = (index + 1 / 2) / THINGS.count - 1 / 2;
  const start = button.width * THINGS.startWidth;
  const across = (button.width + THINGS.spread) * near;
  return {
    x: lane * (start + across * age),
    y: -button.height / 2 - up * age + THINGS.fall * age ** 2,
    size:
      (THINGS.size + THINGS.sizeJitter * sizeChance) * near * scaleThing(age),
    angle:
      (sizeChance - 1 / 2) * THINGS.tilt +
      (speedChance - 1 / 2) * THINGS.turnSpeed * age,
  };
}

// The things of the app, thrown up with the drops.
export function drawThings(ctx: Canvas, scene: ShapeScene, time: number) {
  // A picture that did not arrive has no size, and a canvas refuses to draw it.
  const things = scene.things.filter(({ width }) => width > 0);
  if (things.length === 0) return;
  // A copy gets much smaller here: without this, its thin lines break into dots.
  ctx.imageSmoothingQuality = "medium";
  for (let index = 0; index < THINGS.count; index += 1) {
    const thing = things[index % things.length];
    const age = time - THINGS.gapS * (index % THINGS.groups);
    if (!thing || age <= 0) continue;
    const { x, y, size, angle } = placeThing(scene, index, age);
    if (size < THINGS.smallestSize) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(thing, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
}
