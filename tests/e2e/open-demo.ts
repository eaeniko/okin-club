import { expect, type Page } from "@playwright/test";
import type { AppId } from "../../src/lib/app-ids";
import { DRAWING_ORDERS, drawingFile } from "../../src/lib/drawing-files";

// The size of the drawing in CSS pixels: nothing at all while nothing reacts.
export function readCanvasSize(page: Page) {
  return page.locator("canvas").evaluate((element) => {
    const { width, height } = element as HTMLCanvasElement;
    const ratio = Math.min(2, window.devicePixelRatio);
    return [width / ratio, height / ratio];
  });
}

// The demo falls onto the screen, with a drawing of its own: wait for both to end.
export async function waitForLanding(page: Page) {
  await page.waitForFunction(
    () =>
      !document
        .getAnimations()
        .some(
          (animation) =>
            animation instanceof CSSAnimation &&
            animation.animationName === "demo-fall",
        ),
  );
  await expect.poll(() => readCanvasSize(page)).toEqual([0, 0]);
}

// Until its drawing is gone.
export async function waitForReaction(page: Page, act: () => Promise<void>) {
  await act();
  await expect.poll(() => readCanvasSize(page)).not.toEqual([0, 0]);
  await expect.poll(() => readCanvasSize(page)).toEqual([0, 0]);
}

// The two pictures that fly in a big reaction, asked for when the demo opens: call it before that.
export function waitForPictures(page: Page, app: AppId) {
  return Promise.all(
    DRAWING_ORDERS.map(async (order) => {
      const response = await page.waitForResponse(
        (answer) => new URL(answer.url()).pathname === drawingFile(app, order),
      );
      await response.finished();
    }),
  );
}
