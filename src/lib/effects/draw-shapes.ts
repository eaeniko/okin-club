import type { ReactionKind } from "./reaction-kinds";
import { easeOut, progress } from "./reaction-timing";
import { drawDrops, drawRings, drawCloud } from "./draw-burst";
import {
  fadeDrawing,
  fillCircle,
  FULL_TURN,
  noise,
  pointAround,
  type Canvas,
  type ShapeScene,
} from "./shape-primitives";

const PUFFS = { count: 7, radius: 14, growS: 0.26 };
type Puffs = Readonly<{ distance: number; scale: number; drift: number }>;

function drawPuffs(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  { distance, scale, drift }: Puffs,
) {
  const grow = easeOut(progress(time, 0, PUFFS.growS));
  ctx.globalAlpha = 1;
  ctx.fillStyle = scene.colors.shade;
  for (let index = 0; index < PUFFS.count; index += 1) {
    const size = 1 + noise(scene.seed, index) / 2;
    const { x, y } = pointAround(
      scene,
      ((index + noise(scene.seed, index + PUFFS.count) / 2) / PUFFS.count) *
        FULL_TURN,
      distance * grow,
    );
    fillCircle(
      ctx,
      { x, y: y + drift * time },
      PUFFS.radius * size * scale * grow,
    );
  }
}

type Bubbles = Readonly<{
  count: number;
  radius: number;
  distance: number;
  startS: number;
  gapS: number;
  lifeS: number;
}>;
const BUBBLE = { line: 4, rise: 26 };

// Each bubble rises, grows and closes once, one after the other: it never twinkles.
function drawBubbles(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  bubbles: Bubbles,
) {
  const { count, radius, distance, startS, gapS, lifeS } = bubbles;
  const { colors, seed } = scene;
  ctx.globalAlpha = 1;
  for (let index = 0; index < count; index += 1) {
    const life = progress(time, startS + index * gapS, lifeS);
    if (life <= 0 || life >= 1) continue;
    const chance = noise(seed, index);
    // Neighbors show up apart from each other, all around the button.
    const angle = ((index * 2 + chance) / count) * FULL_TURN;
    const { x, y } = pointAround(scene, angle, distance * (1 + chance / 2));
    const size = radius * (1 / 2 + chance) * Math.sin(Math.PI * life);
    const center = { x, y: y - BUBBLE.rise * life };
    const color = index % 2 === 0 ? colors.product : colors.paper;
    if (index % 2 === 0) {
      ctx.fillStyle = color;
      fillCircle(ctx, center, size);
      continue;
    }
    ctx.lineWidth = BUBBLE.line;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(center.x, center.y, size, 0, FULL_TURN);
    ctx.stroke();
  }
}

const SPEED = {
  count: 7,
  overflow: 30,
  length: 110,
  thickness: 9,
  travel: 150,
  growS: 0.34,
  fadeStartS: 0.36,
  fadeS: 0.28,
};
// Round tails that rush past the button, to the right.
function drawSpeedLines(ctx: Canvas, scene: ShapeScene, time: number) {
  const { button, colors, seed } = scene;
  const rush = easeOut(progress(time, 0, SPEED.growS));
  const height = button.height + 2 * SPEED.overflow;
  ctx.globalAlpha = 1 - progress(time, SPEED.fadeStartS, SPEED.fadeS);
  for (let index = 0; index < SPEED.count; index += 1) {
    const chance = noise(seed, index);
    const line = (index / (SPEED.count - 1) - 1 / 2) * height;
    const tail = SPEED.length * (1 / 2 + chance);
    const start = -button.width / 2 + (chance - 1 / 2) * SPEED.overflow;
    const head = start + (button.width + SPEED.travel * chance) * rush;
    ctx.lineWidth = SPEED.thickness * (1 / 2 + chance);
    ctx.strokeStyle = index % 2 === 0 ? colors.product : colors.paper;
    ctx.beginPath();
    ctx.moveTo(head - tail - button.width * (1 - rush), line);
    ctx.lineTo(head, line);
    ctx.stroke();
  }
}

// The ink around the button, which would melt into a burst of its own color.
const RING_WIDTH = 10;
function traceButton(ctx: Canvas, { button, cornerRadius }: ShapeScene) {
  const { width, height } = button;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, cornerRadius);
}

function drawRing(ctx: Canvas, scene: ShapeScene) {
  ctx.globalAlpha = 1;
  ctx.lineWidth = RING_WIDTH;
  ctx.strokeStyle = scene.colors.ink;
  traceButton(ctx, scene);
  ctx.stroke();
}

const FADE = { startS: 0.44, lengthS: 0.3 };
function fadePart(time: number) {
  return progress(time, FADE.startS, FADE.lengthS);
}

const BURST = { radius: 25, distance: 12, drops: 10 };
function drawBurst(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  scale: number,
) {
  drawCloud(ctx, scene, time, {
    radius: BURST.radius * scale,
    distance: BURST.distance * scale,
  });
  drawRing(ctx, scene);
  fadeDrawing(ctx, scene, fadePart(time));
  drawDrops(ctx, scene, time, {
    count: Math.round(BURST.drops * scale),
    scale,
  });
}

const BIG = 1.35;
const ONE_RING = { count: 1, scale: 1 };
const TWO_RINGS = { count: 2, scale: 2.4 };
const MANY_BUBBLES: Bubbles = {
  count: 9,
  radius: 13,
  distance: 24,
  startS: -0.12,
  gapS: 0.045,
  lifeS: 0.46,
};
const LAST_BUBBLES: Bubbles = {
  count: 6,
  radius: 12,
  distance: 66,
  startS: 0.16,
  gapS: 0.07,
  lifeS: 0.42,
};
const SMOKE: Puffs = { distance: 9, scale: 1.1, drift: 26 };

const DUST: Puffs = { distance: 30, scale: 1.8, drift: -40 };
const DUST_WIDTH = 160;
// Dust at the two bottom corners of the screen, where the demo hits the ground.
function drawGroundDust(ctx: Canvas, scene: ShapeScene, time: number) {
  const { button, screen } = scene;
  for (const cornerX of [0, screen.width]) {
    ctx.save();
    ctx.translate(
      cornerX - (button.x + button.width / 2),
      screen.height - (button.y + button.height / 2),
    );
    const ground = { ...button, width: DUST_WIDTH };
    drawPuffs(ctx, { ...scene, button: ground }, time, DUST);
    ctx.restore();
  }
}

const SHAPES: Record<
  ReactionKind,
  (ctx: Canvas, scene: ShapeScene, time: number) => void
> = {
  complete(ctx, scene, time) {
    drawBurst(ctx, scene, time, 1);
  },
  unlock(ctx, scene, time) {
    drawRings(ctx, scene, time, TWO_RINGS);
    drawBurst(ctx, scene, time, BIG);
    drawBubbles(ctx, scene, time, LAST_BUBBLES);
  },
  save(ctx, scene, time) {
    drawRings(ctx, scene, time, ONE_RING);
    drawBubbles(ctx, scene, time, MANY_BUBBLES);
  },
  next: drawSpeedLines,
  undo(ctx, scene, time) {
    drawPuffs(ctx, scene, time, SMOKE);
    fadeDrawing(ctx, scene, fadePart(time));
  },
  land(ctx, scene, time) {
    drawGroundDust(ctx, scene, time);
    fadeDrawing(ctx, scene, fadePart(time));
  },
};

function atButton(ctx: Canvas, { button }: ShapeScene, draw: () => void) {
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

// The canvas is over the page: with the shape of the button erased, the drawing looks like it comes from behind.
export function eraseButton(ctx: Canvas, scene: ShapeScene) {
  atButton(ctx, scene, () => {
    ctx.globalCompositeOperation = "destination-out";
    traceButton(ctx, scene);
    ctx.fill();
  });
}
