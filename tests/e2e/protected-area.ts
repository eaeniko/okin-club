import type { Locator } from "@playwright/test";

// The clock is the one of a machine that may be slow: this only says that the drawing goes away.
export const GONE_BY_MS = 5000;

type Drawing = Readonly<{
  ageMs: number;
  color: string;
  background: string;
  // Painted pixels on the whole screen, more or less, and the points of the protected area that have paint.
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
  // How much around the control is protected too: the ring of the keyboard focus.
  ringPx?: number;
  // The reaction comes after an open panel leaves, and the canvas of the panel, the first one, leaves with it.
  isAfterPanel?: boolean;
  act?: () => Promise<void>;
}>;

// Looks at every drawing of a reaction, and at every frame of the screen, from the click until the canvas is empty again. The protected area is the
// control at rest, a grid of points, each one taken to where the control has it at that moment: the box of a control
// that leans is larger than the control.
export async function recordReaction(
  pressed: Locator,
  {
    controlSelector = "*",
    ringPx = 0,
    isAfterPanel = false,
    act,
  }: RecordOptions = {},
): Promise<Recording> {
  const recorder = await pressed.evaluateHandle(
    (element, { goneByMs, selector, ring, isLate }) => {
      const GRID_PX = 2;
      // The edge itself is smooth: a pixel there is half of each.
      const EDGE_PX = 1.5;
      // Counting one pixel in four says how much is painted, in a quarter of the time.
      const PAINT_STEP = 4;
      const canvas = [...document.querySelectorAll("canvas")].at(
        isLate ? -1 : 0,
      );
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

      const readPixels = (
        left: number,
        top: number,
        columns: number,
        rows: number,
      ) => {
        const { data } = ctx.getImageData(left, top, columns, rows);
        return new Uint32Array(data.buffer);
      };

      const countPainted = () => {
        const pixels = readPixels(0, 0, canvas.width, canvas.height);
        let count = 0;
        for (let index = 0; index < pixels.length; index += PAINT_STEP)
          if (pixels[index] !== 0) count += PAINT_STEP;
        return count;
      };

      // Read it before the pixels, which take a while: in WebKit the control goes on moving in the middle of a frame.
      const readControl = () => {
        const styles = getComputedStyle(control);
        const width = Number.parseFloat(styles.width) + 2 * ring;
        const height = Number.parseFloat(styles.height) + 2 * ring;
        const radius = Math.min(
          Number.parseFloat(styles.borderTopLeftRadius) + ring,
          width / 2,
          height / 2,
        );
        const matrix = new DOMMatrix(styles.transform);
        const box = control.getBoundingClientRect();
        const centerX = box.x + box.width / 2;
        const centerY = box.y + box.height / 2;
        const { color, backgroundColor: background } = styles;
        return {
          width,
          height,
          radius,
          matrix,
          centerX,
          centerY,
          color,
          background,
        };
      };

      // Reads only the box of the control. The reaction ends by the clock: with the whole screen read at every look, a slow
      // machine saw 3 drawings of about 20 (P-088).
      const countOnControl = (place: ReturnType<typeof readControl>) => {
        const { width, height, radius, matrix, centerX, centerY } = place;
        const ratio = canvas.width / canvas.clientWidth;
        const halfWidth =
          (Math.abs(matrix.a) * width + Math.abs(matrix.c) * height) / 2;
        const halfHeight =
          (Math.abs(matrix.b) * width + Math.abs(matrix.d) * height) / 2;
        const left = Math.floor((centerX - halfWidth) * ratio);
        const top = Math.floor((centerY - halfHeight) * ratio);
        const columns = Math.floor((centerX + halfWidth) * ratio) - left + 1;
        const rows = Math.floor((centerY + halfHeight) * ratio) - top + 1;
        // Outside the canvas nothing is painted.
        const pixels = readPixels(left, top, columns, rows);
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
          const column = Math.floor(screenX * ratio) - left;
          const row = Math.floor(screenY * ratio) - top;
          return (pixels[row * columns + column] ?? 0) !== 0;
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

      // The browser gives every frame one time, which stays the same until the next one.
      const readFrameTime = () => Number(document.timeline.currentTime);
      let drawn:
        | { frameTime: number; place: ReturnType<typeof readControl> }
        | undefined;
      const lookAtDrawing = () => {
        if (canvas.width === 0) return;
        const place = readControl();
        drawn = { frameTime: readFrameTime(), place };
        const ageMs = performance.now() - start;
        drawings.push({
          ageMs,
          all: countPainted(),
          onControl: countOnControl(place),
          color: place.color,
          background: place.background,
        });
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
        // Looking at a drawing takes more than 10 ms, and nobody who visits the site waits for it: in the frame of a drawing, the
        // control counts where it was before that look.
        const place =
          drawn?.frameTime === readFrameTime() ? drawn.place : readControl();
        frames.push({
          ageMs: performance.now() - start,
          onControl: canvas.width > 0 ? countOnControl(place) : 0,
          color: place.color,
          background: place.background,
          isLeaning: place.matrix.c !== 0,
          overflow: Math.max(
            ...scrollers.map((part) => part.scrollWidth - part.clientWidth),
          ),
        });
      };
      const record = async () => {
        // After a panel the drawing starts later than the click, and the code that draws asks for its first frame only then.
        const isWaiting = () =>
          start === 0 ||
          (isLate &&
            canvas.width === 0 &&
            performance.now() - start < goneByMs);
        while (isWaiting()) await new Promise(requestAnimationFrame);
        // The code that draws asked for its first frame in the click. Asked for after it, ours comes after it in every frame, and
        // sees the control where it was erased.
        await new Promise((resolve) => {
          setTimeout(resolve);
        });
        let ageMs = 0;
        do {
          await new Promise(requestAnimationFrame);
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
    {
      goneByMs: GONE_BY_MS,
      selector: controlSelector,
      ring: ringPx,
      isLate: isAfterPanel,
    },
  );
  if (act) await act();
  else
    await pressed.evaluate((element) => {
      if (element instanceof HTMLElement) element.click();
    });
  return recorder.evaluate(({ recording }) => recording);
}
