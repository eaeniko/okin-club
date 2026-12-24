import type { Canvas, Point } from "./shape-primitives";

// Where one step to the right, one step down and the point 0, 0 go on the screen.
type Matrix = Readonly<{ right: Point; down: Point; origin: Point }>;
type DrawingState = Readonly<{
  globalAlpha: number;
  globalCompositeOperation: string;
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
}>;
type Place = Readonly<{
  matrix: Matrix;
  scaleX: number;
  scaleY: number;
  isClipped: boolean;
}>;
type Paint = Pick<
  DrawingState,
  "globalAlpha" | "globalCompositeOperation" | "lineWidth"
> &
  Pick<Place, "scaleX" | "scaleY"> &
  // Where the point 0, 0 is now.
  Point &
  Readonly<{
    call: string;
    color: string;
    text?: string;
    picture?: CanvasImageSource;
    // What the edge of the shape reaches, on the screen. None inside a clip: that only paints over another shape.
    points: readonly Point[];
  }>;
type Curve = [pullX: number, pullY: number, endX: number, endY: number];
type Arc = [
  x: number,
  y: number,
  radius: number,
  start: number,
  end: number,
  isBackwards?: boolean,
];
type RoundRect = [
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
];
type PicturePlace = [left: number, top: number, width: number, height: number];
type Transform = [
  rightX: number,
  rightY: number,
  downX: number,
  downY: number,
  x: number,
  y: number,
];

const LETTER_WIDTH = 20;
const LETTER_HEIGHT = 30;
const ARC_POINTS = 16;
const CENTER: Point = { x: 0, y: 0 };
const START: Place = {
  matrix: { right: { x: 1, y: 0 }, down: { x: 0, y: 1 }, origin: CENTER },
  scaleX: 1,
  scaleY: 1,
  isClipped: false,
};

function movePoint({ right, down, origin }: Matrix, { x, y }: Point): Point {
  return {
    x: origin.x + right.x * x + down.x * y,
    y: origin.y + right.y * x + down.y * y,
  };
}

function combine(matrix: Matrix, next: Matrix): Matrix {
  const direction = { ...matrix, origin: CENTER };
  return {
    right: movePoint(direction, next.right),
    down: movePoint(direction, next.down),
    origin: movePoint(matrix, next.origin),
  };
}

// For tests: a Path2D that keeps the points its line goes through.
export class PathStandIn {
  readonly points: Point[] = [];

  moveTo(across: number, down: number) {
    this.points.push({ x: across, y: down });
  }

  lineTo(across: number, down: number) {
    this.points.push({ x: across, y: down });
  }

  quadraticCurveTo(...[pullX, pullY, endX, endY]: Curve) {
    const start = this.points.at(-1) ?? { x: pullX, y: pullY };
    // The curve does not reach the point that pulls it: its middle goes half of the way.
    const middle = (from: number, pull: number, to: number) =>
      ((from + to) / 2 + pull) / 2;
    this.points.push(
      { x: middle(start.x, pullX, endX), y: middle(start.y, pullY, endY) },
      { x: endX, y: endY },
    );
  }

  arc(...[centerX, centerY, radius, start, end]: Arc) {
    for (let step = 0; step <= ARC_POINTS; step += 1) {
      const angle = start + ((end - start) * step) / ARC_POINTS;
      this.points.push({
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      });
    }
  }

  roundRect(...[left, top, width, height, radius]: RoundRect) {
    const quarter = Math.PI / 2;
    const nearX = left + radius;
    const farX = left + width - radius;
    const nearY = top + radius;
    const farY = top + height - radius;
    this.arc(farX, farY, radius, 0, quarter);
    this.arc(nearX, farY, radius, quarter, Math.PI);
    this.arc(nearX, nearY, radius, Math.PI, Math.PI + quarter);
    this.arc(farX, nearY, radius, -quarter, 0);
  }

  closePath() {
    const [start] = this.points;
    if (start) this.points.push(start);
  }
}

class CanvasStandIn {
  readonly paints: Paint[] = [];
  globalAlpha = 1;
  globalCompositeOperation = "source-over";
  fillStyle = "";
  strokeStyle = "";
  lineWidth = 1;
  private place = START;
  private path = new PathStandIn();
  private readonly saved: { place: Place; state: DrawingState }[] = [];

  save() {
    const { globalAlpha, globalCompositeOperation } = this;
    const { fillStyle, strokeStyle, lineWidth, place } = this;
    const state = {
      globalAlpha,
      globalCompositeOperation,
      fillStyle,
      strokeStyle,
      lineWidth,
    };
    this.saved.push({ place, state });
  }

  restore() {
    const last = this.saved.pop();
    if (!last) return;
    this.place = last.place;
    Object.assign(this, last.state);
  }

  translate(across: number, down: number) {
    this.move({ origin: { x: across, y: down } });
  }

  scale(across: number, down: number) {
    this.move({ right: { x: across, y: 0 }, down: { x: 0, y: down } });
    const { scaleX, scaleY } = this.place;
    this.place = {
      ...this.place,
      scaleX: scaleX * across,
      scaleY: scaleY * down,
    };
  }

  rotate(angle: number) {
    const right = { x: Math.cos(angle), y: Math.sin(angle) };
    this.move({ right, down: { x: -right.y, y: right.x } });
  }

  transform(...[rightX, rightY, downX, downY, originX, originY]: Transform) {
    this.move({
      right: { x: rightX, y: rightY },
      down: { x: downX, y: downY },
      origin: { x: originX, y: originY },
    });
  }

  clip() {
    this.place = { ...this.place, isClipped: true };
  }

  beginPath() {
    this.path = new PathStandIn();
  }

  moveTo(across: number, down: number) {
    this.path.moveTo(across, down);
  }

  lineTo(across: number, down: number) {
    this.path.lineTo(across, down);
  }

  arc(...arc: Arc) {
    this.path.arc(...arc);
  }

  roundRect(...rect: RoundRect) {
    this.path.roundRect(...rect);
  }

  fill(path = this.path) {
    this.record("fill", this.fillStyle, { points: this.readPoints(path) });
  }

  stroke(path = this.path) {
    this.record("stroke", this.strokeStyle, { points: this.readPoints(path) });
  }

  measureText(text: string) {
    return {
      width: text.length * LETTER_WIDTH,
      actualBoundingBoxAscent: LETTER_HEIGHT,
    };
  }

  fillText(text: string) {
    this.record("fillText", this.fillStyle, { text });
  }

  strokeText(text: string) {
    this.record("strokeText", this.strokeStyle, { text });
  }

  drawImage(
    picture: CanvasImageSource,
    ...[left, top, width, height]: PicturePlace
  ) {
    const path = new PathStandIn();
    path.moveTo(left, top);
    path.lineTo(left + width, top);
    path.lineTo(left + width, top + height);
    path.lineTo(left, top + height);
    this.record("drawImage", "", { picture, points: this.readPoints(path) });
  }

  private move(next: Partial<Matrix>) {
    const matrix = combine(this.place.matrix, { ...START.matrix, ...next });
    this.place = { ...this.place, matrix };
  }

  private readPoints({ points }: PathStandIn) {
    const { isClipped, matrix } = this.place;
    return isClipped ? [] : points.map((point) => movePoint(matrix, point));
  }

  private record(call: string, color: string, more: Partial<Paint>) {
    const { globalAlpha, globalCompositeOperation, lineWidth } = this;
    const { matrix, scaleX, scaleY } = this.place;
    this.paints.push({
      ...matrix.origin,
      scaleX,
      scaleY,
      globalAlpha,
      globalCompositeOperation,
      lineWidth,
      call,
      color,
      points: [],
      ...more,
    });
  }
}

// For tests: a canvas that draws nothing and writes down, for each thing painted, how and where it would be seen.
export function createCanvasStandIn() {
  const canvas = new CanvasStandIn();
  return { ctx: canvas as unknown as Canvas, paints: canvas.paints };
}
