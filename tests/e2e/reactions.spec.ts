import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  REACTION_LIVES_MS,
  type ReactionKind,
} from "../../src/lib/effects/reaction-kinds";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
// Each kind has its own time (spec 011, AC-5), and reaction-rate.test.ts checks it. Here the clock is
// the one of a machine that may be slow: this only says that the drawing goes away.
const GONE_BY_MS = 5000;
// Until here there is a lot to see. A small reaction is over sooner: its end, when it gets smaller, does not count.
const FULL_UNTIL_MS = 700;
const LEAVE_MS = 200;
// What it takes to reach the reaction and the control it comes from.
type DemoAction = Readonly<{
  app: string;
  kind: ReactionKind;
  role?: "button" | "checkbox";
  before?: string;
  action: string;
  // The part of the screen the drawing never covers, around the control: its text or its count.
  clearArea?: string;
  gain: string;
  // Part of what a screen reader hears.
  result: string;
}>;
const DOWNVOTE = "Downvote @ana's reply";
const DEMOS: DemoAction[] = [
  {
    app: "skills",
    kind: "complete",
    action: "Continue React from scratch",
    gain: "+1 lesson",
    result: "React from scratch: 26 of 40 lessons.",
  },
  {
    app: "lit",
    kind: "unlock",
    role: "checkbox",
    before: "Go to the gym",
    action: "Pay the electricity bill",
    clearArea: "label > span",
    gain: "Level 5",
    result: "You reached level 5!",
  },
  {
    app: "tracker",
    kind: "save",
    action: "Save The Witcher (Series)",
    gain: "+1",
    result: "The Witcher (Series)",
  },
  {
    app: "forum",
    kind: "save",
    action: DOWNVOTE,
    clearArea: "div",
    gain: "−1",
    result: "@ana's reply has 13 votes.",
  },
  {
    app: "forum",
    kind: "undo",
    before: DOWNVOTE,
    action: DOWNVOTE,
    clearArea: "div",
    gain: "+1",
    result: "@ana's reply has 14 votes.",
  },
  {
    app: "creators",
    kind: "next",
    action: "Next stage How I edit",
    gain: "Recording",
    result: "How I edit in one hour",
  },
];

const [SKILLS_DEMO] = DEMOS;

// Opens a demo in Anime and gives the control that reacts.
async function openDemo(page: Page, demo: DemoAction | undefined) {
  if (!demo) throw new Error("No demo");
  const { app, role = "button", before, action } = demo;
  await page.goto(`/#try-${app}`);
  const control = page.getByRole(role, { name: action });
  await expect(control).toBeVisible();
  // The demo falls onto the screen, with a drawing of its own: wait for both to end.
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
  await control.scrollIntoViewIfNeeded();
  if (before !== undefined) {
    await page.getByRole(role, { name: before }).click();
    await expect.poll(() => readCanvasSize(page)).not.toEqual([0, 0]);
    await expect.poll(() => readCanvasSize(page)).toEqual([0, 0]);
  }
  return control;
}

type Paint = { ageMs: number; all: number; onButton: number };

// Clicks the action and looks at the canvas about twelve times a second until it is empty again.
function recordReaction(action: Locator, clearArea = "*") {
  return action.evaluate(
    async (button, { goneByMs, area }) => {
      const canvas = document.querySelector("canvas");
      const ctx = canvas?.getContext("2d");
      const clearElement = button.closest(area);
      if (!canvas || !ctx || !clearElement || !(button instanceof HTMLElement))
        throw new Error("No canvas");
      const countPainted = (box: DOMRect) => {
        const ratio = canvas.width / canvas.clientWidth;
        const { data } = ctx.getImageData(
          Math.round(box.x * ratio),
          Math.round(box.y * ratio),
          Math.round(box.width * ratio),
          Math.round(box.height * ratio),
        );
        return data.filter((value, index) => index % 4 === 3 && value > 0)
          .length;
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
          const box = clearElement.getBoundingClientRect();
          // The largest box that fits inside the round corners.
          const { borderTopLeftRadius } = getComputedStyle(clearElement);
          const radius = Math.min(
            Number.parseFloat(borderTopLeftRadius),
            box.width / 2,
            box.height / 2,
          );
          const inset = radius * (1 - Math.SQRT1_2) + 1;
          const text = new DOMRect(
            box.x + inset,
            box.y + inset,
            box.width - 2 * inset,
            box.height - 2 * inset,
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
      } while (canvas.width > 0 && ageMs < goneByMs);
      return { isEmptyBefore, paints, lifeMs: ageMs };
    },
    { goneByMs: GONE_BY_MS, area: clearArea },
  );
}

function readCanvasSize(page: Page) {
  return page.locator("canvas").evaluate((element) => {
    const { width, height } = element as HTMLCanvasElement;
    const ratio = Math.min(2, window.devicePixelRatio);
    return [width / ratio, height / ratio];
  });
}

for (const demo of DEMOS) {
  test(`AC-15, AC-16, AC-18: ${demo.kind} in ${demo.app} is drawn around the button and its text, never over them, and goes away`, async ({
    page,
  }) => {
    const button = await openDemo(page, demo);

    const { isEmptyBefore, paints, lifeMs } = await recordReaction(
      button,
      demo.clearArea,
    );

    expect(isEmptyBefore).toBe(true);
    expect(paints.length).toBeGreaterThan(3);
    expect(paints.filter(({ onButton }) => onButton > 0)).toEqual([]);
    const fullUntilMs = Math.min(
      FULL_UNTIL_MS,
      REACTION_LIVES_MS[demo.kind] - LEAVE_MS,
    );
    const early = paints.filter(({ ageMs }) => ageMs < fullUntilMs);
    expect(early.length).toBeGreaterThan(0);
    expect(Math.min(...early.map(({ all }) => all))).toBeGreaterThan(500);
    expect(lifeMs).toBeLessThan(GONE_BY_MS);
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
  const button = await openDemo(page, SKILLS_DEMO);
  const framesBefore = await readFrames();
  await recordReaction(button);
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
  const button = await openDemo(page, SKILLS_DEMO);
  await button.click();
  await expect.poll(() => readCanvasSize(page)).toEqual([1280, 720]);

  await page.setViewportSize({ width: 390, height: 700 });

  await expect.poll(() => readCanvasSize(page)).toEqual([390, 700]);
  await expect.poll(() => readCanvasSize(page)).toEqual([0, 0]);
});

function readMovement(page: Page) {
  return page.evaluate(() =>
    document
      .getAnimations()
      .map((animation) =>
        animation instanceof CSSAnimation ? animation.animationName : "other",
      ),
  );
}

for (const { mode, moving } of [
  { mode: "Simple", moving: ["blink"] },
  { mode: "Paused", moving: [] },
]) {
  for (const demo of DEMOS) {
    const { app, kind, role = "button", before, action, gain, result } = demo;
    test(
      `AC-10, AC-15, AC-17: in ${mode} ${kind} in the loop of ${app} works, and only its gain shows, still and off the button`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.goto(`/#try-${app}`);
        const dialog = page.getByRole("dialog");
        await dialog.getByText(mode, { exact: true }).click();
        if (before !== undefined)
          await dialog.getByRole(role, { name: before }).click();
        const control = dialog.getByRole(role, { name: action });

        // The name of the control may change with the action: the element stays the same.
        const element = await control.elementHandle();
        await control.click();

        const shownGain = dialog
          .locator("span.fixed")
          .and(dialog.getByText(gain, { exact: true }));
        await expect(shownGain).toBeVisible();
        const gainBox = await shownGain.boundingBox();
        const controlBox = await element.boundingBox();
        if (!gainBox || !controlBox) throw new Error("Not on the screen");
        const isAbove = gainBox.y + gainBox.height <= controlBox.y;
        const isBelow = gainBox.y >= controlBox.y + controlBox.height;
        expect(isAbove || isBelow).toBe(true);
        await expect(dialog.getByRole("status")).toContainText(result);
        await expect(page.locator("canvas")).toHaveCount(0);
        expect([...new Set(await readMovement(page))]).toEqual(moving);
        await expect(shownGain).toHaveCount(0);
      },
    );
  }
}
