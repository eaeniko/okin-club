import type { Locator } from "@playwright/test";

// The clock is the one of a machine that may be slow: this only says that the drawing goes away.
export const GONE_BY_MS = 5000;

type Drawing = Readonly<{
  ageMs: number;
  // Painted pixels on the whole screen, and the points of the protected area that have paint.
  all: number;
  onControl: number;
}>;
type Frame = Readonly<{
  ageMs: number;
  // As in a drawing: between two of them the control goes on moving.
  onControl: number;
  color: string;
  background: string;
  isLeaning: boolean;
  // How much wider than itself the page, or a part of it that scrolls, is.
  overflow: number;
}>;
export type Recording = Readonly<{
  isEmptyBefore: boolean;
  drawings: Drawing[];
  frames: Frame[];
  lifeMs: number;
}>;

type RecordOptions = Readonly<{
  // The control that reacts, when it is around the one that is pressed.
  controlSelector?: string;
  act?: () => Promise<void>;
}>;

// Looks at every drawing of a reaction, and at every frame of the screen, from the click until the canvas is empty again. The protected area is the
// control at rest, a grid of points, each one taken to where the control has it at that moment: the box of a control
// that leans is larger than the control.
export async function recordReaction(
  pressed: Locator,
  { controlSelector = "*", act }: RecordOptions = {},
): Promise<Recording> {
  const recorder = await pressed.evaluateHandle(
    (element, { goneByMs, selector }) => {
      const GRID_PX = 2;
      // The edge itself is smooth: a pixel there is half of each.
      const EDGE_PX = 1.5;
      const canvas = document.querySelector("canvas");
      const ctx = canvas?.getContext("2d", { willReadFrequently: true });
      const control = element.closest(selector);
      const size = Object.getOwnPropertyDescriptor(
        HTMLCanvasElement.prototype,
        "width",
      );
      if (!canvas || !ctx || !control || !size) throw new Error("No canvas");

      const scrollers = [document.documentElement];
      for (let part = control.parentElement; part; part = part.parentElement)
        if (["auto", "scroll"].includes(getComputedStyle(part).overflowX))
          scrollers.push(part);

      const readPixels = () => {
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        return new Uint32Array(data.buffer);
      };

      const countOnControl = (pixels: Uint32Array) => {
        const styles = getComputedStyle(control);
        const width = Number.parseFloat(styles.width);
        const height = Number.parseFloat(styles.height);
        const radius = Math.min(
          Number.parseFloat(styles.borderTopLeftRadius),
          width / 2,
          height / 2,
        );
        const matrix = new DOMMatrix(styles.transform);
        const box = control.getBoundingClientRect();
        const centerX = box.x + box.width / 2;
        const centerY = box.y + box.height / 2;
        const ratio = canvas.width / canvas.clientWidth;
        const isInside = (across: number, down: number) => {
          const cornerX = Math.abs(across) - (width / 2 - radius);
          const cornerY = Math.abs(down) - (height / 2 - radius);
          const gap =
            Math.hypot(Math.max(0, cornerX), Math.max(0, cornerY)) +
            Math.min(0, Math.max(cornerX, cornerY));
          return gap <= radius - EDGE_PX;
        };
        const isPainted = (across: number, down: number) => {
          const screenX = centerX + matrix.a * across + matrix.c * down;
          const screenY = centerY + matrix.b * across + matrix.d * down;
          const column = Math.floor(screenX * ratio);
          const row = Math.floor(screenY * ratio);
          if (column < 0 || column >= canvas.width) return false;
          return (pixels[row * canvas.width + column] ?? 0) !== 0;
        };
        let count = 0;
        for (let down = -height / 2; down <= height / 2; down += GRID_PX)
          for (let across = -width / 2; across <= width / 2; across += GRID_PX)
            if (isInside(across, down) && isPainted(across, down)) count += 1;
        return count;
      };

      const isEmptyBefore = canvas.width === 0;
      const drawings: Drawing[] = [];
      const frames: Frame[] = [];
      let start = 0;
      document.addEventListener(
        "click",
        () => {
          start = performance.now();
        },
        { capture: true, once: true },
      );

      const lookAtDrawing = () => {
        if (canvas.width === 0) return;
        const ageMs = performance.now() - start;
        const pixels = readPixels();
        const all = pixels.reduce(
          (count, pixel) => (pixel === 0 ? count : count + 1),
          0,
        );
        drawings.push({ ageMs, all, onControl: countOnControl(pixels) });
      };
      // Each drawing starts by giving the canvas its size, and is whole when the code that draws it ends.
      Object.defineProperty(canvas, "width", {
        configurable: true,
        get: () => Number(size.get?.call(canvas)),
        set: (width: number) => {
          size.set?.call(canvas, width);
          if (width > 0) queueMicrotask(lookAtDrawing);
        },
      });

      const lookAtFrame = () => {
        const styles = getComputedStyle(control);
        frames.push({
          ageMs: performance.now() - start,
          onControl: canvas.width > 0 ? countOnControl(readPixels()) : 0,
          color: styles.color,
          background: styles.backgroundColor,
          isLeaning: new DOMMatrix(styles.transform).c !== 0,
          overflow: Math.max(
            ...scrollers.map((part) => part.scrollWidth - part.clientWidth),
          ),
        });
      };
      const record = async () => {
        let ageMs = 0;
        do {
          await new Promise(requestAnimationFrame);
          // The code that draws may run after this one in the same frame.
          await new Promise((resolve) => {
            setTimeout(resolve);
          });
          if (start === 0) continue;
          ageMs = performance.now() - start;
          lookAtFrame();
        } while (
          drawings.length === 0
            ? ageMs < goneByMs
            : canvas.width > 0 && ageMs < goneByMs
        );
        Reflect.deleteProperty(canvas, "width");
        return { isEmptyBefore, drawings, frames, lifeMs: ageMs };
      };
      return { recording: record() };
    },
    { goneByMs: GONE_BY_MS, selector: controlSelector },
  );
  if (act) await act();
  else
    await pressed.evaluate((element) => {
      if (element instanceof HTMLElement) element.click();
    });
  return recorder.evaluate(({ recording }) => recording);
}
