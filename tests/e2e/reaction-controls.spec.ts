import { expect, test, type Locator, type Page } from "@playwright/test";
import { readCanvasSize, waitForLanding, waitForReaction } from "./open-demo";
import { recordReaction } from "./protected-area";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const SCREENS = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
];
// Each press and each pause between two takes half of the 80 ms from one click to the next.
const QUICK_CLICKS = { clickCount: 3, delay: 40 };
const SETTLED_MS = 1500;
// 60 letters, the most a task can have.
const LONG_TASK =
  "Call the school about the documents and buy the new uniforms";

type RealControl = Readonly<{
  name: string;
  app: string;
  find: (page: Page) => Locator;
  // The control that reacts, when it is around the one that is pressed.
  controlSelector?: string;
  prepare?: (page: Page) => Promise<void>;
  // The reaction also changes what is written on it, and so its width.
  hasNewText?: boolean;
}>;

const TASK = "label > span";
const VOTES = "div";
const findButton = (name: string) => (page: Page) =>
  page.getByRole("button", { name });
const findAdd = (page: Page) =>
  page.getByRole("button", { name: "Add", exact: true });
const writeTask = (text: string) => (page: Page) =>
  page.getByRole("textbox").fill(text);

const SHORT_TASK: RealControl = {
  name: "a task with a short name",
  app: "lit",
  find: (page) => page.getByRole("checkbox", { name: "Go to the gym" }),
  controlSelector: TASK,
};
const VOTE_FOR: RealControl = {
  name: "a vote for",
  app: "forum",
  find: findButton("Upvote @ana's reply"),
  controlSelector: VOTES,
};
const CONTROLS: readonly RealControl[] = [
  { name: "Add", app: "lit", find: findAdd, prepare: writeTask("Read") },
  SHORT_TASK,
  {
    name: "a task with a name that fills the row",
    app: "lit",
    find: (page) => page.getByRole("checkbox", { name: LONG_TASK }),
    controlSelector: TASK,
    async prepare(page) {
      await writeTask(LONG_TASK)(page);
      await waitForReaction(page, () => findAdd(page).click());
    },
  },
  {
    name: "the chip of a task",
    app: "lit",
    find: findButton("change the attribute of Go to the gym"),
    hasNewText: true,
  },
  VOTE_FOR,
  {
    ...VOTE_FOR,
    name: "a vote against",
    find: findButton("Downvote @ana's reply"),
  },
  {
    ...VOTE_FOR,
    name: "a vote taken back",
    prepare: (page) => waitForReaction(page, () => VOTE_FOR.find(page).click()),
  },
  {
    name: "Next stage",
    app: "creators",
    find: findButton("Next stage How I edit"),
    hasNewText: true,
  },
  {
    name: "Next stage, when it publishes",
    app: "creators",
    find: findButton("My desk setup tour"),
    hasNewText: true,
  },
];

async function openControl(page: Page, control: RealControl) {
  await page.goto(`/#try-${control.app}`);
  await expect(control.find(page).or(findAdd(page)).first()).toBeVisible();
  await waitForLanding(page);
  await control.prepare?.(page);
  const pressed = control.find(page);
  await pressed.scrollIntoViewIfNeeded();
  // The name of the control may change with the action: the element stays the same.
  const element = await pressed.elementHandle();
  return { pressed, element };
}

// Where the control that reacts is, and the shape it has.
function readShape(
  pressed: Awaited<ReturnType<typeof openControl>>["element"],
  selector = "*",
) {
  return pressed.evaluate((element, controlSelector) => {
    const control = element.closest(controlSelector);
    if (!control) throw new Error("No control");
    const { x, y, width, height } = control.getBoundingClientRect();
    const { transform } = getComputedStyle(control);
    return { box: { x, y, width, height }, transform };
  }, selector);
}

async function findCenter(pressed: Locator) {
  const box = await pressed.boundingBox();
  if (!box) throw new Error("Not on the screen");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function pointAtCenter(page: Page, pressed: Locator) {
  const { x, y } = await findCenter(pressed);
  await page.mouse.move(x, y);
}

for (const screen of SCREENS)
  test.describe(`at ${String(screen.width)} px`, () => {
    test.use({ viewport: screen });

    for (const control of CONTROLS) {
      const { name, controlSelector, hasNewText = false } = control;

      test(
        `spec 011, AC-7: ${name} leans, no drawing covers it and nothing gets wider`,
        EVERY_BROWSER,
        async ({ page }) => {
          const { pressed } = await openControl(page, control);
          await pointAtCenter(page, pressed);

          const { drawings, frames } = await recordReaction(pressed, {
            controlSelector,
            async act() {
              await page.mouse.down();
              await page.mouse.up();
            },
          });

          expect(drawings.length).toBeGreaterThan(3);
          expect(Math.max(...drawings.map(({ all }) => all))).toBeGreaterThan(
            300,
          );
          expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);
          expect(frames.some(({ isLeaning }) => isLeaning)).toBe(true);
          expect(Math.max(...frames.map(({ overflow }) => overflow))).toBe(0);
        },
      );

      test(
        `spec 011, AC-3: three quick clicks leave ${name} straight and in its place`,
        EVERY_BROWSER,
        async ({ page }) => {
          const { pressed, element } = await openControl(page, control);
          const before = await readShape(element, controlSelector);
          const { x, y } = await findCenter(pressed);

          await page.mouse.click(x, y, QUICK_CLICKS);

          await expect
            .poll(
              async () => (await readShape(element, controlSelector)).transform,
              { timeout: SETTLED_MS },
            )
            .toBe("none");
          const after = await readShape(element, controlSelector);
          if (hasNewText) expect(after.box.height).toBe(before.box.height);
          else expect(after.box).toEqual(before.box);
        },
      );
    }

    for (const control of CONTROLS)
      test(`spec 011, AC-3: ${control.name}, pressed and let go outside, goes back with no reaction`, async ({
        page,
      }) => {
        const { pressed, element } = await openControl(page, control);
        const before = await readShape(element, control.controlSelector);
        await pointAtCenter(page, pressed);

        await page.mouse.down();
        await expect
          .poll(
            async () => (await readShape(element, "button, .press")).transform,
          )
          .not.toBe("none");
        await page.mouse.move(1, 1);
        await page.mouse.up();

        await expect
          .poll(() => readShape(element, control.controlSelector))
          .toEqual(before);
        expect(await readCanvasSize(page)).toEqual([0, 0]);
      });
  });

const FLASHING: readonly RealControl[] = [
  {
    name: "complete",
    app: "skills",
    find: findButton("Continue React from scratch"),
  },
  { name: "unlock", app: "creators", find: findButton("My desk setup tour") },
];

for (const control of FLASHING)
  for (const hasMouse of [true, false])
    test(`spec 011, AC-4: the text of ${control.name} never has the color of its background, ${hasMouse ? "with" : "without"} the mouse over it`, async ({
      page,
    }) => {
      const { pressed } = await openControl(page, control);
      if (hasMouse) await pressed.hover();
      else await page.mouse.move(1, 1);
      const paper = await page.evaluate(
        () => getComputedStyle(document.body).color,
      );
      await expect
        .poll(() =>
          pressed.evaluate(
            (button) =>
              getComputedStyle(button).backgroundColor ===
              getComputedStyle(document.body).color,
          ),
        )
        .toBe(hasMouse);

      const { frames } = await recordReaction(pressed);

      expect(
        frames.filter(({ color, background }) => color === background),
      ).toEqual([]);
      expect(frames.some(({ background }) => background === paper)).toBe(true);
      if (!hasMouse) expect(frames.at(-1)?.background).not.toBe(paper);
    });
