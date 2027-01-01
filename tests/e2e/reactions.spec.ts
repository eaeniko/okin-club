import { expect, test, type Page } from "@playwright/test";
import { APP_IDS } from "../../src/lib/app-ids";
import { DRAWING_ORDERS, drawingFile } from "../../src/lib/drawing-files";
import {
  REACTION_LIVES_MS,
  type ReactionKind,
} from "../../src/lib/effects/reaction-kinds";
import { chooseMode, chooseModeInDemo } from "./effects-panel";
import {
  readCanvasSize,
  waitForLanding,
  waitForPictures,
  waitForReaction,
} from "./open-demo";
import { GONE_BY_MS, recordReaction } from "./protected-area";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
// Until here there is a lot to see. A small reaction is over sooner: its end, when it gets smaller, does not count.
const FULL_UNTIL_MS = 700;
// A drawing grows from nothing: in the first frames, how much is there depends only on when the frame came.
const FULL_FROM_MS = 50;
const LEAVE_MS = 200;
// What it takes to reach the reaction and the control it comes from.
type DemoAction = Readonly<{
  app: string;
  kind: ReactionKind;
  role?: "button" | "checkbox";
  before?: string;
  action: string;
  // The control that reacts, when it is around the one that is pressed.
  controlSelector?: string;
  gain: string;
  // Part of what a screen reader hears.
  result: string;
}>;
const VOTE_DOWN = "Vote down (How do you go back to a course after a break?)";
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
    controlSelector: ".press",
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
    action: VOTE_DOWN,
    controlSelector: "div",
    gain: "−1",
    result: "30 votes, 1 point spent.",
  },
  {
    app: "forum",
    kind: "undo",
    before: VOTE_DOWN,
    action: VOTE_DOWN,
    controlSelector: "div",
    gain: "+1",
    result: "Vote removed: 31 votes, 1 point back.",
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
const LEVEL_UP = DEMOS.find(({ kind }) => kind === "unlock");

// Opens a demo in Anime and gives the control that reacts.
async function openDemo(page: Page, demo: DemoAction | undefined) {
  if (!demo) throw new Error("No demo");
  const { app, role = "button", before, action } = demo;
  await page.goto(`/#try-${app}`);
  const control = page.getByRole(role, { name: action });
  await expect(control).toBeVisible();
  await waitForLanding(page);
  await control.scrollIntoViewIfNeeded();
  if (before !== undefined)
    await waitForReaction(page, () =>
      page.getByRole(role, { name: before }).click(),
    );
  return control;
}

for (const demo of DEMOS) {
  test(`AC-15, AC-16, AC-18: ${demo.kind} in ${demo.app} is drawn around the button and its text, never over them, and goes away`, async ({
    page,
  }) => {
    const button = await openDemo(page, demo);

    const { isEmptyBefore, drawings, lifeMs } = await recordReaction(button, {
      controlSelector: demo.controlSelector,
    });

    expect(isEmptyBefore).toBe(true);
    expect(drawings.length).toBeGreaterThan(0);
    expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);
    const fullUntilMs = Math.min(
      FULL_UNTIL_MS,
      REACTION_LIVES_MS[demo.kind] - LEAVE_MS,
    );
    const early = drawings.filter(
      ({ ageMs }) => ageMs >= FULL_FROM_MS && ageMs < fullUntilMs,
    );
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
        await chooseModeInDemo(dialog, mode);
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

// The files of the drawings that the page asked for, in order.
function watchDrawingFiles(page: Page) {
  const asked: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/drawings/")) asked.push(pathname);
  });
  return asked;
}

for (const app of APP_IDS)
  test(`spec 011, AC-6: ${app} open in Anime asks for its own two drawings and no other, and the page alone for none`, async ({
    page,
  }) => {
    const asked = watchDrawingFiles(page);
    await page.goto("/", { waitUntil: "networkidle" });
    expect(asked).toEqual([]);

    const pictures = waitForPictures(page, app);
    await page.goto(`/#try-${app}`);
    await expect(page.locator("canvas")).toHaveCount(1);
    await waitForLanding(page);
    await pictures;

    expect(asked).toEqual(
      DRAWING_ORDERS.map((order) => drawingFile(app, order)),
    );
  });

for (const mode of ["Simple", "Paused"])
  test(`spec 011, AC-6: a demo open in ${mode} asks for no drawing`, async ({
    page,
  }) => {
    const asked = watchDrawingFiles(page);
    await page.goto("/");
    await chooseMode(page, mode);

    await page.goto("/#try-lit");
    await page.getByRole("checkbox", { name: "Go to the gym" }).click();
    await expect(page.getByRole("status")).not.toBeEmpty();
    await page.waitForLoadState("networkidle");

    await expect(page.locator("canvas")).toHaveCount(0);
    expect(asked).toEqual([]);
  });

test("spec 011, AC-6: without the drawings, unlock in LIT is still drawn and goes away, with no error", async ({
  page,
}) => {
  const refused: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/drawings/*", async (route) => {
    refused.push(new URL(route.request().url()).pathname);
    await route.abort();
  });
  const control = await openDemo(page, LEVEL_UP);

  const { drawings, lifeMs } = await recordReaction(control, {
    controlSelector: LEVEL_UP?.controlSelector,
  });

  expect(refused).toHaveLength(DRAWING_ORDERS.length);
  expect(drawings.length).toBeGreaterThan(0);
  expect(Math.max(...drawings.map(({ all }) => all))).toBeGreaterThan(500);
  expect(lifeMs).toBeLessThan(GONE_BY_MS);
  expect(errors).toEqual([]);
});

test(
  "spec 011, AC-6: in unlock, both things of LIT really reach the canvas",
  EVERY_BROWSER,
  async ({ page }) => {
    // Each browser draws an SVG file in its own way: what counts is how many pixels each call changed.
    await page.addInitScript(() => {
      const { prototype } = CanvasRenderingContext2D;
      const draw = Reflect.get(prototype, "drawImage") as (
        ...args: unknown[]
      ) => void;
      const HALF_PX = 40;
      // The file goes to a small canvas once, and that copy goes to the drawing.
      const files = new Map<unknown, string>();
      Object.defineProperty(prototype, "drawImage", {
        value(this: CanvasRenderingContext2D, ...args: unknown[]) {
          const [source] = args;
          if (source instanceof HTMLImageElement) {
            files.set(this.canvas, new URL(source.src).pathname);
            draw.apply(this, args);
            return;
          }
          const { e: centerX, f: centerY } = this.getTransform();
          const read = () => {
            const { data } = this.getImageData(
              Math.round(centerX) - HALF_PX,
              Math.round(centerY) - HALF_PX,
              2 * HALF_PX,
              2 * HALF_PX,
            );
            return new Uint32Array(data.buffer);
          };
          const before = read();
          draw.apply(this, args);
          const changed = read().filter(
            (pixel, index) => pixel !== before[index],
          ).length;
          const pathname = files.get(source) ?? "not a copy of a file";
          const { dataset } = document.documentElement;
          const most = JSON.parse(dataset.drawn ?? "{}") as Record<
            string,
            number
          >;
          most[pathname] = Math.max(most[pathname] ?? 0, changed);
          dataset.drawn = JSON.stringify(most);
        },
      });
    });
    const pictures = waitForPictures(page, "lit");
    const control = await openDemo(page, LEVEL_UP);
    await pictures;

    await waitForReaction(page, () => control.click());

    const drawn = await page.evaluate(
      () =>
        JSON.parse(document.documentElement.dataset.drawn ?? "{}") as Record<
          string,
          number
        >,
    );
    const files = DRAWING_ORDERS.map((order) => drawingFile("lit", order));
    expect(new Set(Object.keys(drawn))).toEqual(new Set(files));
    for (const changed of Object.values(drawn))
      expect(changed).toBeGreaterThan(200);
  },
);
