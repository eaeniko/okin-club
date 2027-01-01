import { expect, test, type Locator, type Page } from "@playwright/test";
import type { AppId } from "../../src/lib/app-ids";
import { openProfile } from "./effects-panel";
import {
  addTask,
  findWords,
  readCanvasSize,
  waitForLanding,
  waitForPictures,
  waitForReaction,
} from "./open-demo";
import { recordReaction } from "./protected-area";

// Runs in the three engines (playwright.config.ts): the smallest screen is enough for that.
const EVERY_BROWSER = { tag: "@every-browser" };
const SCREENS = [
  { viewport: { width: 320, height: 640 }, details: EVERY_BROWSER },
  { viewport: { width: 390, height: 844 }, details: {} },
];
// Each press and each pause between two takes half of the 80 ms from one click to the next.
const QUICK_CLICKS = { clickCount: 3, delay: 40 };
const SETTLED_MS = 1500;
// The waits of Playwright get longer, and the last look would be long before the end.
const LOOK_EVERY_MS = 100;
// 60 letters, the most a task can have.
const LONG_TASK =
  "Call the school about the documents and buy the new uniforms";

// A gap of 3 px and a line of 3 px (globals.css).
const FOCUS_RING_PX = 6;

type RealControl = Readonly<{
  name: string;
  app: AppId;
  find: (page: Page) => Locator;
  // The control that reacts, when it is around the one that is pressed.
  controlSelector?: string;
  prepare?: (page: Page) => Promise<void>;
  // The reaction also changes what is written on it, and so its width.
  hasNewText?: boolean;
  // A task done goes to the group of the ones done: it moves up or down, and what is written on it changes.
  changesGroup?: boolean;
  // One of its texts may take two lines and the other one: where that happens depends on how wide the machine draws the letters.
  // What is around it stays in place all the same (demo-loops.spec.ts).
  mayTakeTwoLines?: boolean;
}>;

const TASK = ".press";
const VOTES = "div";
const findButton = (name: string | RegExp) => (page: Page) =>
  page.getByRole("button", { name });
const inProfile = async (page: Page) => {
  await waitForEntrance(
    await openProfile(page.getByRole("dialog", { name: "LIT" })),
  );
};

// Until what just came in stands still.
const waitForEntrance = (part: Locator) =>
  part.evaluate((element) =>
    Promise.all(
      element
        .getAnimations({ subtree: true })
        .filter(
          (animation) =>
            animation instanceof CSSAnimation &&
            ["enter", "panel-rise", "panel-grow"].includes(
              animation.animationName,
            ),
        )
        .map(({ finished }) => finished),
    ),
  );

const SHORT_TASK: RealControl = {
  name: "a task with a short name",
  app: "lit",
  find: (page) => page.getByRole("checkbox", { name: "Go to the gym" }),
  controlSelector: TASK,
  changesGroup: true,
};
const VOTE_FOR: RealControl = {
  name: "a vote for",
  app: "forum",
  find: findButton("Upvote @ana's reply"),
  controlSelector: VOTES,
};
const NEXT_STAGE: RealControl = {
  name: "Next stage",
  app: "creators",
  find: findButton("Next stage How I edit"),
  hasNewText: true,
};
const CONTROLS: readonly RealControl[] = [
  SHORT_TASK,
  {
    name: "a task with a name that fills the row",
    app: "lit",
    find: (page) => page.getByRole("checkbox", { name: LONG_TASK }),
    controlSelector: TASK,
    changesGroup: true,
    async prepare(page) {
      await addTask(page.getByRole("dialog", { name: "LIT" }), LONG_TASK);
      await expect(page.getByRole("status")).toContainText(LONG_TASK);
      await waitForLanding(page);
    },
  },
  {
    name: "a task that gives a level",
    app: "lit",
    find: (page) =>
      page.getByRole("checkbox", { name: "Pay the electricity bill" }),
    controlSelector: TASK,
    changesGroup: true,
    prepare: (page) =>
      waitForReaction(page, () => SHORT_TASK.find(page).click()),
  },
  {
    name: "a rest day",
    app: "lit",
    find: findButton(/rest day/i),
    prepare: inProfile,
    hasNewText: true,
    mayTakeTwoLines: true,
  },
  {
    name: "the mode that goes down",
    app: "lit",
    find: findButton(/Relaxed$/),
    async prepare(page) {
      await inProfile(page);
      await page.getByRole("button", { name: /^Mode/ }).click();
    },
    hasNewText: true,
  },
  {
    name: "a subtask",
    app: "lit",
    find: (page) => page.getByRole("checkbox", { name: "Weights" }),
    controlSelector: TASK,
  },
  {
    name: "a free day taken off",
    app: "lit",
    find: findButton("Saturday"),
    async prepare(page) {
      await inProfile(page);
      await page.getByRole("button", { name: /^Free days/ }).click();
    },
  },
  {
    name: "what the assistant offers",
    app: "lit",
    find: findButton(/^(?:Add both|They are on your list)/),
    async prepare(page) {
      await page.getByRole("tab", { name: "Assistant" }).click();
      await page.getByRole("button", { name: /buy fruit/ }).click();
      await waitForEntrance(page.getByRole("tabpanel"));
    },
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
  NEXT_STAGE,
  {
    name: "Next stage, when it publishes",
    app: "creators",
    find: findButton("My desk setup tour"),
    hasNewText: true,
  },
];

// What is pressed is gone, or in a panel: the answer is somewhere else on the screen.
const archiveFirst = (dialog: Locator) =>
  dialog
    .getByRole("button", { name: /^Archive / })
    .first()
    .click();
const ANSWERS_ELSEWHERE: readonly Readonly<{
  name: string;
  prepare: (page: Page, dialog: Locator) => Promise<void>;
  findPlace: (dialog: Locator) => Locator;
  act: (dialog: Locator) => Promise<void>;
}>[] = [
  {
    name: "a note archived",
    // With one there already, the group is on the screen before the press.
    prepare: (page, dialog) =>
      waitForReaction(page, () => archiveFirst(dialog)),
    findPlace: (dialog) => dialog.locator("[data-archived]"),
    act: archiveFirst,
  },
  {
    name: "a note corrected",
    async prepare(_page, dialog) {
      await findWords(dialog, "").first().click();
      await dialog.getByRole("dialog").getByRole("textbox").fill("Buy bread");
    },
    findPlace: (dialog) => dialog.locator("[data-note]").first(),
    act: (dialog) => dialog.getByRole("button", { name: "Keep" }).click(),
  },
  {
    name: "a folder that exists, asked for again",
    async prepare(_page, dialog) {
      await dialog.getByRole("button", { name: "New folder" }).click();
      await dialog.getByRole("dialog").getByRole("textbox").fill("ideas");
    },
    findPlace: (dialog) =>
      dialog.locator("[data-folder]").filter({ hasText: "Ideas" }),
    act: (dialog) =>
      dialog.getByRole("dialog").getByRole("textbox").press("Enter"),
  },
];

async function openControl(page: Page, control: RealControl) {
  await page.goto(`/#try-${control.app}`);
  await expect(
    control
      .find(page)
      .or(page.getByRole("tab", { name: "Today" }))
      .first(),
  ).toBeVisible();
  await waitForLanding(page);
  // On a slow machine the first content is still coming in, and its place would be read too soon.
  await waitForEntrance(page.getByRole("dialog"));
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

for (const { viewport, details } of SCREENS)
  test.describe(`at ${String(viewport.width)} px`, () => {
    test.use({ viewport });

    for (const control of CONTROLS) {
      const { name, controlSelector, hasNewText = false } = control;

      test(
        `spec 011, AC-7: ${name} leans, no drawing covers it and nothing gets wider`,
        details,
        async ({ page }) => {
          // A big reaction draws them too, and they must not cover the control either.
          const pictures = waitForPictures(page, control.app);
          const { pressed } = await openControl(page, control);
          await pictures;
          await pointAtCenter(page, pressed);

          const { drawings, frames } = await recordReaction(pressed, {
            controlSelector,
            async act() {
              await page.mouse.down();
              await page.mouse.up();
            },
          });

          expect(drawings.length).toBeGreaterThan(0);
          expect(Math.max(...drawings.map(({ all }) => all))).toBeGreaterThan(
            300,
          );
          expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);
          expect(frames.filter(({ onControl }) => onControl > 0)).toEqual([]);
          expect(frames.some(({ isLeaning }) => isLeaning)).toBe(true);
          expect(Math.max(...frames.map(({ overflow }) => overflow))).toBe(0);
        },
      );

      test(
        `spec 011, AC-3: three quick clicks leave ${name} straight and in its place`,
        details,
        async ({ page }) => {
          const { pressed, element } = await openControl(page, control);
          const before = await readShape(element, controlSelector);
          const { x, y } = await findCenter(pressed);

          await page.mouse.click(x, y, QUICK_CLICKS);

          await expect
            .poll(
              async () => (await readShape(element, controlSelector)).transform,
              { timeout: SETTLED_MS, intervals: [LOOK_EVERY_MS] },
            )
            .toBe("none");
          const after = await readShape(element, controlSelector);
          if (!control.mayTakeTwoLines && !control.changesGroup)
            expect(after.box.height).toBe(before.box.height);
          if (control.changesGroup) {
            // The first click does it, and the others do not reach the task that takes its place.
            await expect(pressed).toBeChecked();
            expect(after.box.x).toBe(before.box.x);
            return;
          }
          expect(after.box.y).toBe(before.box.y);
          if (!hasNewText) expect(after.box).toEqual(before.box);
        },
      );
    }

    for (const { name, prepare, findPlace, act } of ANSWERS_ELSEWHERE)
      test(
        `spec 015, AC-17 to AC-19: ${name} answers in its place, no drawing covers it and nothing gets wider`,
        details,
        async ({ page }) => {
          const pictures = waitForPictures(page, "lit");
          await page.goto("/#try-lit");
          const dialog = page.getByRole("dialog", { name: "LIT" });
          await dialog.getByRole("tab", { name: "Notes" }).click();
          await waitForLanding(page);
          await pictures;
          await prepare(page, dialog);
          const place = findPlace(dialog);
          await place.scrollIntoViewIfNeeded();

          const { drawings, frames } = await recordReaction(place, {
            isAfterPanel: true,
            act: () => act(dialog),
          });

          expect(drawings.length).toBeGreaterThan(0);
          expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);
          expect(frames.filter(({ onControl }) => onControl > 0)).toEqual([]);
          expect(Math.max(...frames.map(({ overflow }) => overflow))).toBe(0);
        },
      );

    test(
      "spec 015, AC-13: what was saved in a panel reacts on its row once the panel is gone, no drawing covers it and nothing gets wider",
      details,
      async ({ page }) => {
        const pictures = waitForPictures(page, "lit");
        await page.goto("/#try-lit");
        const dialog = page.getByRole("dialog", { name: "LIT" });
        const words = findWords(dialog, "Go to the gym");
        await expect(words).toBeVisible();
        await waitForLanding(page);
        await words.click();
        await pictures;
        await dialog.getByRole("button", { name: /^Attribute/ }).click();
        await dialog
          .getByRole("button", { name: "Intelligence", exact: true })
          .click();
        const save = dialog.getByRole("button", { name: "Save" });

        const { drawings, frames } = await recordReaction(words, {
          controlSelector: TASK,
          isAfterPanel: true,
          act: () => save.click(),
        });

        await expect(save).toHaveCount(0);
        await expect(words).toContainText("Intelligence");
        await expect(words).toBeFocused();
        await expect(dialog.getByRole("status")).toHaveText(
          "Go to the gym: now in Intelligence. Achievement earned: I know myself.",
        );
        expect(drawings.length).toBeGreaterThan(0);
        expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);
        expect(frames.filter(({ onControl }) => onControl > 0)).toEqual([]);
        expect(Math.max(...frames.map(({ overflow }) => overflow))).toBe(0);
      },
    );

    for (const control of CONTROLS)
      test(`spec 011, AC-3: ${control.name}, pressed and let go outside, goes back with no reaction`, async ({
        page,
      }) => {
        const { pressed, element } = await openControl(page, control);
        const before = await readShape(element, control.controlSelector);
        const status = page.getByRole("status").first();
        const saidBefore = await status.textContent();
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
        // A small drawing may already be gone: what was said is not.
        expect(await status.textContent()).toBe(saidBefore);
      });
  });

const WITH_THE_KEYBOARD: readonly (RealControl & { key: string })[] = [
  { ...NEXT_STAGE, key: "Enter" },
  // The ring is around the box, inside the control that reacts.
  { ...SHORT_TASK, key: "Space" },
];

for (const control of WITH_THE_KEYBOARD)
  test(
    `spec 011, AC-7: with the keyboard on ${control.name}, no drawing covers it nor the ring of the focus`,
    EVERY_BROWSER,
    async ({ page }) => {
      const { controlSelector, key } = control;
      const { pressed } = await openControl(page, control);
      await pressed.focus();
      expect(
        await pressed.evaluate((element) => element.matches(":focus-visible")),
      ).toBe(true);

      const { drawings, frames } = await recordReaction(pressed, {
        controlSelector,
        ringPx: FOCUS_RING_PX,
        act: () => page.keyboard.press(key),
      });

      expect(drawings.length).toBeGreaterThan(0);
      expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);
      expect(frames.filter(({ onControl }) => onControl > 0)).toEqual([]);
    },
  );

// The colors of the control at the start of each of its animations, read at once: the flash lasts 90 ms, and a slow machine may
// draw its first frame after that.
const watchStarts = (control: Locator) =>
  control.evaluateHandle((element) => {
    const looks: { color: string; background: string }[] = [];
    element.animate = (...options) => {
      const animation = Element.prototype.animate.apply(element, options);
      const { color, backgroundColor } = getComputedStyle(element);
      looks.push({ color, background: backgroundColor });
      return animation;
    };
    return looks;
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
    test(
      `spec 011, AC-4: the text of ${control.name} never has the color of its background, ${hasMouse ? "with" : "without"} the mouse over it`,
      control.name === "complete" && !hasMouse ? EVERY_BROWSER : {},
      async ({ page }) => {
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

        const starts = await watchStarts(pressed);
        const { drawings, frames } = await recordReaction(pressed);

        const looks = [...(await starts.jsonValue()), ...drawings, ...frames];
        expect(
          looks.filter(({ color, background }) => color === background),
        ).toEqual([]);
        expect(looks.some(({ background }) => background === paper)).toBe(true);
        if (!hasMouse) expect(frames.at(-1)?.background).not.toBe(paper);
      },
    );
