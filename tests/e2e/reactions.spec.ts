import { expect, test, type Page } from "@playwright/test";

const LONGEST_LIFE_MS = 1500;
const DEMOS = [
  { app: "skills", kind: "complete" },
  { app: "lit", kind: "unlock" },
  { app: "tracker", kind: "save" },
  { app: "forum", kind: "undo" },
  { app: "creators", kind: "next" },
];

async function openDemo(page: Page, app: string) {
  await page.goto(`/#try-${app}`);
  await expect(actionButton(page)).toBeVisible();
  // The dialog arrives in a short transition: wait for it to be still.
  await page.waitForFunction(
    () =>
      !document
        .getAnimations()
        .some(
          (animation) =>
            animation instanceof CSSAnimation &&
            animation.animationName === "demo-open",
        ),
  );
}

function actionButton(page: Page) {
  return page.getByRole("button", { name: "Try the reaction" });
}

type Paint = { ageMs: number; all: number; onButton: number };

// Clicks the action and looks at the canvas about twelve times a second until it is empty again.
function recordReaction(page: Page) {
  return actionButton(page).evaluate(async (button, longestMs) => {
    const canvas = document.querySelector("canvas");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !(button instanceof HTMLElement))
      throw new Error("No canvas");
    const countPainted = (area: DOMRect) => {
      const ratio = canvas.width / canvas.clientWidth;
      const { data } = ctx.getImageData(
        Math.round(area.x * ratio),
        Math.round(area.y * ratio),
        Math.round(area.width * ratio),
        Math.round(area.height * ratio),
      );
      return data.filter((value, index) => index % 4 === 3 && value > 0).length;
    };
    const nextFrame = () =>
      new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });

    const isEmptyBefore = canvas.width === 0;
    const start = performance.now();
    button.click();
    const paints: Paint[] = [];
    let lastLook = 0;
    let ageMs = 0;
    do {
      await nextFrame();
      ageMs = performance.now() - start;
      if (canvas.width > 0 && ageMs - lastLook > 80) {
        lastLook = ageMs;
        const box = button.getBoundingClientRect();
        // Inside the round corners, where the text is.
        const text = new DOMRect(
          box.x + box.height / 2,
          box.y + 1,
          box.width - box.height,
          box.height - 2,
        );
        const screen = new DOMRect(
          0,
          0,
          canvas.clientWidth,
          canvas.clientHeight,
        );
        paints.push({
          ageMs,
          all: countPainted(screen),
          onButton: countPainted(text),
        });
      }
    } while (canvas.width > 0 && ageMs < longestMs * 2);
    return { isEmptyBefore, paints, lifeMs: ageMs };
  }, LONGEST_LIFE_MS);
}

function readCanvasSize(page: Page) {
  return page.locator("canvas").evaluate((element) => {
    const { width, height } = element as HTMLCanvasElement;
    const ratio = Math.min(2, window.devicePixelRatio);
    return [width / ratio, height / ratio];
  });
}

for (const { app, kind } of DEMOS) {
  test(`AC-15, AC-16, AC-18: ${kind} is drawn around the button, never over it, and goes away`, async ({
    page,
  }) => {
    await openDemo(page, app);

    const { isEmptyBefore, paints, lifeMs } = await recordReaction(page);

    expect(isEmptyBefore).toBe(true);
    expect(paints.length).toBeGreaterThan(5);
    expect(paints.filter(({ onButton }) => onButton > 0)).toEqual([]);
    const early = paints.filter(({ ageMs }) => ageMs < 700);
    expect(Math.min(...early.map(({ all }) => all))).toBeGreaterThan(500);
    expect(lifeMs).toBeLessThan(LONGEST_LIFE_MS + 100);
  });
}

test("AC-18: no frame is asked for while nothing reacts", async ({ page }) => {
  await page.addInitScript(() => {
    const askFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      const { dataset } = document.documentElement;
      dataset.frames = String(Number(dataset.frames ?? 0) + 1);
      return askFrame(callback);
    };
  });
  const readFrames = () =>
    page.evaluate(() => Number(document.documentElement.dataset.frames ?? 0));
  await openDemo(page, "skills");
  const framesBefore = await readFrames();
  await recordReaction(page);
  const framesAfter = await readFrames();
  expect(framesAfter).toBeGreaterThan(framesBefore);

  const quietMs = 400;
  const framesLater = await page.evaluate(
    (delay) =>
      new Promise((resolve) => {
        setTimeout(() => {
          resolve(Number(document.documentElement.dataset.frames));
        }, delay);
      }),
    quietMs,
  );
  expect(framesLater).toBe(framesAfter);
});

test("AC-16: the drawing follows a window that changes size, and nothing stays painted", async ({
  page,
}) => {
  await openDemo(page, "lit");
  await actionButton(page).click();
  await expect.poll(() => readCanvasSize(page)).toEqual([1280, 720]);

  await page.setViewportSize({ width: 390, height: 700 });

  await expect.poll(() => readCanvasSize(page)).toEqual([390, 700]);
  await expect.poll(() => readCanvasSize(page)).toEqual([0, 0]);
});

for (const mode of ["Simple", "Paused"]) {
  test(`AC-15, AC-17: in ${mode} only the gain shows, still and off the button`, async ({
    page,
  }) => {
    await openDemo(page, "skills");
    const dialog = page.getByRole("dialog");
    await dialog.getByText(mode, { exact: true }).click();

    await actionButton(page).click();

    const gain = dialog.getByText("+20 XP", { exact: true });
    await expect(gain).toBeVisible();
    await expect(dialog.getByRole("status")).toHaveText(
      "The reaction gave +20 XP",
    );
    await expect(page.locator("canvas")).toHaveCount(0);
    const gainBox = await gain.boundingBox();
    const buttonBox = await actionButton(page).boundingBox();
    if (!gainBox || !buttonBox) throw new Error("Not on the screen");
    const isAbove = gainBox.y + gainBox.height <= buttonBox.y;
    const isBelow = gainBox.y >= buttonBox.y + buttonBox.height;
    expect(isAbove || isBelow).toBe(true);
    const moving = await page.evaluate(() =>
      document
        .getAnimations()
        .map((animation) => (animation as CSSAnimation).animationName)
        .filter((name) => name !== "blink"),
    );
    expect(moving).toEqual([]);
    await expect(gain).toHaveCount(0);
  });
}
