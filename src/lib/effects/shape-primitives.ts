import type { Rect, Size } from "./reaction-layout";

export type ReactionColors = Readonly<{
  ink: string;
  paper: string;
  shade: string;
  product: string;
  gain: string;
  outline: string;
  drawingLine: string;
}>;

// The colors of the paint: each shape has a light tone, a dark one and a line of ink.
export type ReactionTones = Readonly<{
  ink: string;
  base: string;
  light: string;
  deep: string;
  stroke: string;
  paper: string;
  smoke: string;
  smokeShade: string;
  smokeFold: string;
  gray: string;
  grayShade: string;
  grayFold: string;
}>;

// Every shape is drawn around the center of the button, in CSS pixels. Times in seconds.
export type ShapeScene = Readonly<{
  button: Rect;
  cornerRadius: number;
  screen: Size;
  tones: ReactionTones;
  seed: number;
  // The pictures of the app's own things. One that did not arrive has no size.
  things: readonly HTMLCanvasElement[];
}>;

export type Canvas = CanvasRenderingContext2D;
export type Point = Readonly<{ x: number; y: number }>;

export const FULL_TURN = Math.PI * 2;
// How far the line of ink goes out of a shape.
export const INK_WIDTH = 2.4;

// Always the same for the same reaction, so a shape does not jump from one drawing to the next.
const NOISE = { seed: 12.9898, index: 78.233, stretch: 43758.5453 };
export function noise(seed: number, index: number) {
  const value =
    Math.sin(seed * NOISE.seed + index * NOISE.index) * NOISE.stretch;
  return value - Math.floor(value);
}

export function fillCircle(ctx: Canvas, { x, y }: Point, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, radius), 0, FULL_TURN);
  ctx.fill();
}

type Inked = Readonly<{ color: string; ink: string; line?: number }>;

// The ink goes first, under the paint: half of it shows, around the shape.
export function fillInked(
  ctx: Canvas,
  path: Path2D,
  { color, ink, line = INK_WIDTH }: Inked,
) {
  ctx.lineWidth = line * 2;
  ctx.strokeStyle = ink;
  ctx.stroke(path);
  ctx.fillStyle = color;
  ctx.fill(path);
}
