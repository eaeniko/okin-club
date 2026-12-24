import type { Canvas } from "./shape-primitives";

type DrawingState = Readonly<{
  globalAlpha: number;
  globalCompositeOperation: string;
  scale: number;
  // Where the point 0, 0 is now.
  x: number;
  y: number;
}>;
type Paint = DrawingState & Readonly<{ call: string; text?: string }>;

const LETTER_WIDTH = 20;
const LETTER_HEIGHT = 30;

// For tests: a canvas that draws nothing and writes down, for each thing painted, how and where it would be seen.
// It does not follow turns and slants: only the scale and the place.
export function createCanvasStandIn() {
  const paints: Paint[] = [];
  const saved: DrawingState[] = [];
  const noop = () => undefined;
  const place = { scale: 1, x: 0, y: 0 };
  const record = (call: string, text?: string) => {
    const { globalAlpha, globalCompositeOperation } = canvas;
    paints.push({
      ...place,
      globalAlpha,
      globalCompositeOperation,
      call,
      text,
    });
  };
  const canvas = {
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    save() {
      const { globalAlpha, globalCompositeOperation } = canvas;
      saved.push({ ...place, globalAlpha, globalCompositeOperation });
    },
    restore() {
      const state = saved.pop();
      if (!state) return;
      const { globalAlpha, globalCompositeOperation, ...oldPlace } = state;
      Object.assign(place, oldPlace);
      Object.assign(canvas, { globalAlpha, globalCompositeOperation });
    },
    translate(across: number, down: number) {
      place.x += across * place.scale;
      place.y += down * place.scale;
    },
    scale(across: number) {
      place.scale *= across;
    },
    rotate: noop,
    transform: noop,
    beginPath: noop,
    roundRect: noop,
    measureText: (text: string) => ({
      width: text.length * LETTER_WIDTH,
      actualBoundingBoxAscent: LETTER_HEIGHT,
    }),
    fill: () => {
      record("fill");
    },
    stroke: () => {
      record("stroke");
    },
    fillText: (text: string) => {
      record("fillText", text);
    },
    strokeText: (text: string) => {
      record("strokeText", text);
    },
  };
  return { ctx: canvas as unknown as Canvas, paints };
}
