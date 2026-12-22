import type { Rect, Size } from "./reaction-layout";

export type ReactionColors = Readonly<{
  ink: string;
  paper: string;
  shade: string;
  product: string;
  gain: string;
  outline: string;
}>;

// Every shape is drawn around the center of the button, in CSS pixels. Times in seconds.
export type ShapeScene = Readonly<{
  button: Rect;
  cornerRadius: number;
  screen: Size;
  colors: ReactionColors;
  seed: number;
}>;

export type Canvas = CanvasRenderingContext2D;
export type Point = Readonly<{ x: number; y: number }>;

export const FULL_TURN = Math.PI * 2;
export const THIN_INK_WIDTH = 6;

// Always the same for the same reaction, so a shape does not jump from one drawing to the next.
const NOISE = { seed: 12.9898, index: 78.233, stretch: 43758.5453 };
export function noise(seed: number, index: number) {
  const value =
    Math.sin(seed * NOISE.seed + index * NOISE.index) * NOISE.stretch;
  return value - Math.floor(value);
}

// A point at a distance from the edge of the button, so a shape keeps its size around a wide one.
export function pointAround(
  { button }: ShapeScene,
  angle: number,
  distance: number,
): Point {
  return {
    x: Math.cos(angle) * (button.width / 2 + distance),
    y: Math.sin(angle) * (button.height / 2 + distance),
  };
}

export function tracePolygon(ctx: Canvas, points: readonly Point[]) {
  ctx.beginPath();
  for (const { x, y } of points) ctx.lineTo(x, y);
  ctx.closePath();
}

// The outline first and the color over it: the ink stays whole outside the shape.
export function inkAndFill(ctx: Canvas, ink: string, fill: string) {
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

const STAR_TIPS = 4;
const STAR_WAIST = 0.3;
export function drawStar(ctx: Canvas, center: Point, radius: number) {
  const corners = STAR_TIPS * 2;
  tracePolygon(
    ctx,
    Array.from({ length: corners }, (_, index) => {
      const angle = (index / corners) * FULL_TURN - Math.PI / 2;
      const reach = index % 2 === 0 ? radius : radius * STAR_WAIST;
      return {
        x: center.x + Math.cos(angle) * reach,
        y: center.y + Math.sin(angle) * reach,
      };
    }),
  );
}

// Fades what is drawn so far as one picture: faded one by one, the shapes would show through each other.
export function fadeDrawing(ctx: Canvas, { screen }: ShapeScene, fade: number) {
  if (fade <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.globalAlpha = fade;
  // From the button, wherever it is, this reaches every corner of the screen.
  ctx.fillRect(
    -screen.width,
    -screen.height,
    2 * screen.width,
    2 * screen.height,
  );
  ctx.restore();
}
