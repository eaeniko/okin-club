import { expect, type Locator, type Page } from "@playwright/test";
import type { AppId } from "../../src/lib/app-ids";
import { DRAWING_ORDERS, drawingFile } from "../../src/lib/drawing-files";

// An open panel has a canvas of its own, which comes before the one of the demo.
const findCanvas = (page: Page) => page.locator("canvas").first();

// The size of the drawing in CSS pixels: nothing at all while nothing reacts.
export function readCanvasSize(page: Page) {
  return findCanvas(page).evaluate((element) => {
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

// The panel of LIT that writes a task, from the one button that creates.
export async function openNewTask(dialog: Locator) {
  await dialog.locator("[aria-haspopup=menu]").click();
  await dialog
    .getByRole("menuitem", { name: /^(?:New task|Nova tarefa)$/ })
    .click();
  const panel = dialog.getByRole("dialog", {
    name: /^(?:New task|Nova tarefa)$/,
  });
  await expect(panel.getByRole("textbox")).toBeFocused();
  return panel;
}

// The panel of LIT that writes a note, from the same button.
export async function openNewNote(dialog: Locator) {
  await dialog.locator("[aria-haspopup=menu]").click();
  const name = /^(?:New note|Nova anotação)$/;
  await dialog.getByRole("menuitem", { name }).click();
  const panel = dialog.getByRole("dialog", { name });
  await expect(panel.getByRole("textbox")).toBeFocused();
  return panel;
}

const FIRST_DRAWING_MS = 5000;

// Until its drawing is gone. The page looks for it by itself, from before the action: a small one is over in 650 ms, and a look
// from here may come later than that.
export async function waitForReaction(page: Page, act: () => Promise<void>) {
  const watcher = await findCanvas(page).evaluateHandle((element, waitMs) => {
    const canvas = element as HTMLCanvasElement;
    const watch = async () => {
      const endMs = performance.now() + waitMs;
      while (canvas.width === 0 && performance.now() < endMs)
        await new Promise(requestAnimationFrame);
      return canvas.width > 0;
    };
    return { isDrawn: watch() };
  }, FIRST_DRAWING_MS);
  await act();
  expect(await watcher.evaluate(({ isDrawn }) => isDrawn)).toBe(true);
  await expect.poll(() => readCanvasSize(page)).toEqual([0, 0]);
}

// Writes a task in the panel and adds it: its answer is drawn on its row, by the demo, once the panel is gone.
export async function addTask(dialog: Locator, text: string) {
  const panel = await openNewTask(dialog);
  await panel.getByRole("textbox").fill(text);
  await panel.getByRole("button", { name: /^(?:Add|Adicionar)$/ }).click();
  await expect(panel).toHaveCount(0);
  const task = dialog.getByRole("checkbox", { name: text, exact: true });
  await expect(task).toBeVisible();
  return task;
}

// The words of a task open it.
export function findWords(place: Page | Locator, name: string) {
  return place.getByRole("button", {
    name: new RegExp(`^(?:Edit|Editar)\\s*${name}`),
  });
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
