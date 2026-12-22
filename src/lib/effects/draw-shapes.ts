import type { ReactionKind } from "./reaction-kinds";
import { easeOut, progress } from "./reaction-timing";
import { drawFocusLines, drawRays, drawShards, drawSpikes } from "./draw-burst";
import {
  drawStar,
  fadeDrawing,
  FULL_TURN,
  inkAndFill,
  noise,
  pointAround,
  THIN_INK_WIDTH,
  tracePolygon,
  type Canvas,
  type ShapeScene,
} from "./shape-primitives";

const PUFFS = {
  count: 7,
  radius: 14,
  growS: 0.26,
  highlight: 0.8,
  highlightShift: 0.14,
};
type Puffs = Readonly<{ distance: number; scale: number; drift: number }>;

function drawPuffs(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  { distance, scale, drift }: Puffs,
) {
  const grow = easeOut(progress(time, 0, PUFFS.growS));
  const clouds = Array.from({ length: PUFFS.count }, (_, index) => {
    const size = 1 + noise(scene.seed, index) / 2;
    const { x, y } = pointAround(
      scene,
      ((index + noise(scene.seed, index + PUFFS.count) / 2) / PUFFS.count) *
        FULL_TURN,
      distance * grow,
    );
    return {
      x,
      y: y + drift * time,
      radius: PUFFS.radius * size * scale * grow,
    };
  });
  const paintClouds = (color: string, size: number, shift: number) => {
    ctx.fillStyle = color;
    for (const { x, y, radius } of clouds) {
      const offset = radius * shift;
      ctx.beginPath();
      ctx.arc(x - offset, y - offset, radius * size, 0, FULL_TURN);
      ctx.fill();
    }
  };
  ctx.globalAlpha = 1;
  ctx.lineWidth = THIN_INK_WIDTH;
  ctx.strokeStyle = scene.colors.ink;
  for (const { x, y, radius } of clouds) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, FULL_TURN);
    ctx.stroke();
  }
  paintClouds(scene.colors.outline, 1, 0);
  paintClouds(scene.colors.shade, PUFFS.highlight, PUFFS.highlightShift);
}

type Sparkles = Readonly<{
  count: number;
  radius: number;
  distance: number;
  startS: number;
  gapS: number;
  lifeS: number;
}>;
// Each sparkle grows and closes once, one after the other: it never twinkles.
function drawSparkles(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  sparkles: Sparkles,
) {
  const { count, radius, distance, startS, gapS, lifeS } = sparkles;
  ctx.globalAlpha = 1;
  ctx.lineWidth = THIN_INK_WIDTH;
  for (let index = 0; index < count; index += 1) {
    const life = progress(time, startS + index * gapS, lifeS);
    if (life <= 0 || life >= 1) continue;
    const chance = noise(scene.seed, index);
    // Neighbors light up apart from each other, all around the button.
    const angle = ((index * 2 + chance) / count) * FULL_TURN;
    const center = pointAround(scene, angle, distance * (1 + chance / 2));
    drawStar(ctx, center, radius * (1 + chance / 2) * Math.sin(Math.PI * life));
    const { colors } = scene;
    inkAndFill(
      ctx,
      colors.ink,
      index % 2 === 0 ? colors.paper : colors.product,
    );
  }
}

const SPEED = {
  count: 9,
  overflow: 34,
  length: 130,
  thickness: 8,
  travel: 150,
  growS: 0.34,
  fadeStartS: 0.36,
  fadeS: 0.28,
  bluntness: 1.6,
};
// Long tails that rush past the button, to the right.
function drawSpeedLines(ctx: Canvas, scene: ShapeScene, time: number) {
  const { button, colors, seed } = scene;
  const rush = easeOut(progress(time, 0, SPEED.growS));
  const height = button.height + 2 * SPEED.overflow;
  ctx.globalAlpha = 1 - progress(time, SPEED.fadeStartS, SPEED.fadeS);
  ctx.lineWidth = THIN_INK_WIDTH;
  for (let index = 0; index < SPEED.count; index += 1) {
    const chance = noise(seed, index);
    const middle = (index / (SPEED.count - 1) - 1 / 2) * height;
    const half = SPEED.thickness * (1 / 2 + chance);
    const tail = SPEED.length * (1 / 2 + chance);
    const start = -button.width / 2 + (chance - 1 / 2) * SPEED.overflow;
    const head = start + (button.width + SPEED.travel * chance) * rush;
    tracePolygon(ctx, [
      { x: head - tail - button.width * (1 - rush), y: middle },
      { x: head - half * SPEED.bluntness, y: middle - half },
      { x: head, y: middle },
      { x: head - half * SPEED.bluntness, y: middle + half },
    ]);
    inkAndFill(
      ctx,
      colors.ink,
      index % 2 === 0 ? colors.product : colors.paper,
    );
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

const IMPACT_S = 0.08;
const BURST = {
  reach: 46,
  base: 13,
  backReach: 66,
  backBase: 26,
  puffDistance: 34,
};
function drawBurst(
  ctx: Canvas,
  scene: ShapeScene,
  time: number,
  scale: number,
) {
  const { colors } = scene;
  drawPuffs(ctx, scene, time, {
    distance: BURST.puffDistance * scale,
    scale,
    drift: 0,
  });
  drawSpikes(ctx, scene, time + IMPACT_S, {
    reach: BURST.backReach * scale,
    base: BURST.backBase * scale,
    fill: colors.paper,
  });
  drawSpikes(ctx, scene, time, {
    reach: BURST.reach * scale,
    base: BURST.base * scale,
    fill: colors.product,
  });
  drawRing(ctx, scene);
  fadeDrawing(ctx, scene, fadePart(time));
  drawRays(ctx, scene, time, scale);
  drawShards(ctx, scene, time, scale);
}

const BIG = 1.5;
const FEW_SPARKLES: Sparkles = {
  count: 5,
  radius: 13,
  distance: 40,
  startS: 0.12,
  gapS: 0.08,
  lifeS: 0.4,
};
const MANY_SPARKLES: Sparkles = {
  count: 9,
  radius: 24,
  distance: 22,
  startS: -0.12,
  gapS: 0.045,
  lifeS: 0.46,
};
const LAST_SPARKLES: Sparkles = {
  count: 9,
  radius: 16,
  distance: 62,
  startS: 0.16,
  gapS: 0.07,
  lifeS: 0.42,
};
const SMALL = 0.55;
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
    drawSparkles(ctx, scene, time, FEW_SPARKLES);
  },
  unlock(ctx, scene, time) {
    drawFocusLines(ctx, scene, time);
    drawBurst(ctx, scene, time, BIG);
    drawSparkles(ctx, scene, time, LAST_SPARKLES);
  },
  save(ctx, scene, time) {
    drawRays(ctx, scene, time, SMALL);
    drawSparkles(ctx, scene, time, MANY_SPARKLES);
  },
  next: drawSpeedLines,
  undo(ctx, scene, time) {
    drawPuffs(ctx, scene, time, SMOKE);
    fadeDrawing(ctx, scene, fadePart(time));
  },
  land(ctx, scene, time) {
    drawGroundDust(ctx, scene, time);
    fadeDrawing(ctx, scene, fadePart(time));
    drawRays(ctx, scene, time, SMALL);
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
