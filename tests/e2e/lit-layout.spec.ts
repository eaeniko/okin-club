import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  chooseModeInProfile,
  effectsButton,
  expectModeOnButton,
  openProfile,
} from "./effects-panel";
import { openNewTask, waitForLanding } from "./open-demo";
import { waitFrames } from "./wait-frames";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const PHONE = { width: 390, height: 844 };
const COMPUTER = { width: 1280, height: 800 };
// AC-7.
const FIRST_TASK_LIMIT_PX = 260;
const MOST_TAB_STOPS = 40;
const SCROLL_LIMIT_MS = 2000;
const PAGES = [
  {
    address: "/",
    list: "Your tasks",
    last: "Run 3 km",
    bill: "Pay the electricity bill",
  },
  {
    address: "/pt",
    list: "Suas tarefas",
    last: "Correr 3 km",
    bill: "Pagar a conta de luz",
  },
];

async function openLit(page: Page, address = "/") {
  await page.goto(`${address}#try-lit`);
  const dialog = page.getByRole("dialog", { name: "LIT" });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await waitForLanding(page);
  return dialog;
}

async function readBox(place: Locator) {
  const box = await place.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

const findCreate = (dialog: Locator) => dialog.locator("[aria-haspopup=menu]");
const findBar = (dialog: Locator) => dialog.locator(".app-menu");
const findName = (dialog: Locator) =>
  dialog.locator("[data-landing-mark]:visible");
const findBell = (dialog: Locator) =>
  dialog.getByRole("button", { name: /^(?:Reminders|Lembretes), / });
const findLevel = (dialog: Locator) =>
  dialog.getByRole("button", { name: /^(?:Level|Nível) / });
const findStreak = (dialog: Locator) =>
  dialog.getByText(/^(?:Streak|Sequência): $/).locator("..");
const findTask = (dialog: Locator, name: string) =>
  dialog.locator("[data-task]", {
    has: dialog.page().getByRole("checkbox", { name, exact: true }),
  });
const findScroller = (dialog: Locator) => dialog.locator(".demo-app > *");

function scrollToTheEnd(dialog: Locator) {
  return findScroller(dialog).evaluate((element) => {
    element.scrollTop = element.scrollHeight;
    return element.scrollTop;
  });
}

for (const { address, list, last, bill } of PAGES) {
  test(
    `spec 015, AC-7: on ${address} at 390 by 844 the first task starts at 260 px at most, and the four are whole over the bar`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(PHONE);
      const dialog = await openLit(page, address);
      const tasks = dialog
        .getByRole("list", { name: list })
        .locator("[data-task]");

      await expect(tasks).toHaveCount(4);
      const first = await readBox(tasks.first());
      const fourth = await readBox(tasks.last());
      expect(first.y).toBeLessThanOrEqual(FIRST_TASK_LIMIT_PX);
      await expect(tasks.first()).toContainText(bill);
      await expect(tasks.last()).toContainText(last);
      expect(fourth.bottom).toBeLessThanOrEqual(
        (await readBox(findBar(dialog))).y,
      );
    },
  );

  for (const width of [195, 320, 351, 352, 390])
    test(`spec 015, AC-1: on ${address} at ${String(width)} px the header has the name, the bell and the level, and the streak only from 22rem`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 640 });
      const dialog = await openLit(page, address);

      const name = await readBox(findName(dialog));
      const bell = await readBox(findBell(dialog));
      const level = await readBox(findLevel(dialog));
      expect(name.x).toBeGreaterThanOrEqual(0);
      expect(name.right).toBeLessThanOrEqual(bell.x);
      expect(bell.right).toBeLessThanOrEqual(level.x);
      expect(Math.min(bell.width, bell.height)).toBeGreaterThanOrEqual(44);
      expect(level.right).toBeLessThanOrEqual(width);
      expect(Math.min(level.width, level.height)).toBeGreaterThanOrEqual(44);
      await expect(findStreak(dialog)).toBeVisible({ visible: width >= 352 });
      for (const box of await dialog.getByRole("checkbox").all()) {
        const { width: across, height } = await readBox(box);
        expect(Math.min(across, height)).toBeGreaterThanOrEqual(44);
      }
      expect(
        await dialog.evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });
}

test("spec 015, AC-1: on a computer the name is once on the screen, in the menu at the left", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  const dialog = await openLit(page);

  await expect(findName(dialog)).toHaveCount(1);
  await expect(findBar(dialog).locator("[data-landing-mark]")).toBeVisible();
  const menu = await readBox(findBar(dialog));
  expect((await readBox(findLevel(dialog))).x).toBeGreaterThan(menu.right);
});

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-9: at ${String(viewport.width)} px, at the end of the scroll, the last row is clear of what floats, and the header stays`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openLit(page);

      expect(await scrollToTheEnd(dialog)).toBeGreaterThan(0);
      await waitFrames(page, 2);

      const last = await readBox(
        dialog.getByRole("tabpanel").locator("section").last(),
      );
      const strip = await readBox(dialog.locator(".demo-strip"));
      expect((await readBox(findLevel(dialog))).y).toBeGreaterThanOrEqual(
        strip.bottom,
      );
      await expect(findLevel(dialog)).toBeInViewport({ ratio: 1 });
      const limit =
        viewport === PHONE
          ? (await readBox(findCreate(dialog))).y
          : viewport.height;
      expect(last.bottom).toBeLessThanOrEqual(limit);
    },
  );

test(
  "spec 015, AC-9: with Tab and with Shift and Tab, nothing that floats covers what has the focus",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openLit(page);
    const create = await readBox(findCreate(dialog));
    const boxes: string[] = [];

    await findScroller(dialog).focus();
    for (const key of ["Tab", "Shift+Tab"])
      for (let step = 0; step < MOST_TAB_STOPS; step += 1) {
        await page.keyboard.press(key);
        const focused = dialog
          .getByRole("tabpanel")
          .locator(":focus:not([aria-haspopup])");
        if ((await focused.count()) === 0) continue;
        const name = await focused.evaluate((element) => element.outerHTML);
        // On a busy machine WebKit scrolls some time after the focus.
        await expect(async () => {
          const { y, bottom } = await readBox(focused);
          const header = await readBox(findLevel(dialog));
          expect(y, name).toBeGreaterThanOrEqual(header.bottom);
          expect(bottom, name).toBeLessThanOrEqual(create.y);
        }).toPass({ timeout: SCROLL_LIMIT_MS });
        boxes.push(name);
      }

    expect(new Set(boxes).size).toBeGreaterThan(10);
  },
);

test(
  "spec 015, AC-8: a task done goes to Done with the focus on its box, and back",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openLit(page);
    const bill = dialog.getByRole("checkbox", { name: PAGES[0]?.bill });
    const readTop = async () =>
      (await readBox(findTask(dialog, PAGES[0]?.bill ?? ""))).y;
    const before = await readTop();

    await bill.focus();
    await page.keyboard.press("Space");
    await expect(dialog.getByText("3 of 4 done")).toBeVisible();
    await expect(bill).toBeFocused();
    expect(await readTop()).toBeGreaterThan(before);

    await page.keyboard.press("Space");
    await expect(dialog.getByText("2 of 4 done")).toBeVisible();
    await expect(bill).toBeFocused();
  },
);

test(
  "spec 015, AC-17b: the first Esc clears the search and keeps the demo, and the next one closes it",
  EVERY_BROWSER,
  async ({ page }) => {
    const dialog = await openLit(page);
    const search = dialog.getByRole("textbox", { name: "Search tasks" });
    await search.fill("read");
    await expect(dialog.getByRole("heading", { name: "1 task" })).toBeVisible();

    await search.press("Escape");
    await expect(search).toHaveValue("");
    await waitFrames(page, 20);
    await expect(dialog).toBeVisible();

    await search.press("Escape");
    await expect(dialog).toHaveCount(0);
  },
);

for (const { screen, search, query, result } of [
  {
    screen: "Today",
    search: "Search tasks",
    query: "read",
    result: "Read ten pages",
  },
  {
    screen: "Notes",
    search: "Search notes",
    query: "cat",
    result: "A name for the cat: Pixel",
  },
])
  test(
    `spec 015, AC-17b: on a result of ${screen}, the first Esc clears the search and keeps the demo and the focus, and the next one closes it`,
    EVERY_BROWSER,
    async ({ page }) => {
      const dialog = await openLit(page);
      await dialog.getByRole("tab", { name: screen }).click();
      const field = dialog.getByRole("textbox", { name: search });
      await field.fill(query);
      const words = dialog
        .getByRole("listitem")
        .getByRole("button", { name: result })
        .first();
      await expect(dialog.getByRole("heading", { name: /^1 / })).toBeVisible();
      await words.focus();

      await page.keyboard.press("Escape");
      await expect(field).toHaveValue("");
      await waitFrames(page, 20);
      await expect(dialog).toBeVisible();
      await expect(words).toBeFocused();

      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    },
  );

test(
  "spec 015: each screen starts at its top, and so does the open one with a press on its name",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 });
    const dialog = await openLit(page);
    const readTop = () =>
      findScroller(dialog).evaluate((element) => element.scrollTop);

    for (const name of ["Notes", "Today", "Today"]) {
      expect(await scrollToTheEnd(dialog)).toBeGreaterThan(0);
      await dialog.getByRole("tab", { name }).click();
      await expect.poll(readTop).toBe(0);
    }
  },
);

test(
  "spec 015, AC-6, AC-9: a change of screen moves the list, and Create stays in its place all the time",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openLit(page);
    const readCreate = () =>
      findCreate(dialog).evaluate((element) => {
        const { x, y } = element.getBoundingClientRect();
        return { x, y };
      });
    const before = await readCreate();

    for (const name of ["Notes", "Today"]) {
      await dialog.getByRole("tab", { name }).click();
      for (let frame = 0; frame < 5; frame += 1) {
        expect(await readCreate()).toEqual(before);
        await waitFrames(page, 1);
      }
    }
  },
);

test("spec 015: what was written in the panel is a task of both views", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  const dialog = await openLit(page);
  const panel = await openNewTask(dialog);
  await panel.getByRole("textbox").fill("Call the dentist");
  await page.keyboard.press("Enter");
  await expect(panel).toHaveCount(0);
  await expect(findCreate(dialog)).toBeFocused();

  await dialog.getByText("See it on a phone").click();

  await expect(
    dialog.getByRole("checkbox", { name: "Call the dentist" }),
  ).toBeVisible();
});

test(
  "spec 015, AC-5: the effects chosen in the profile hold on the page after the demo closes",
  EVERY_BROWSER,
  async ({ page }) => {
    const dialog = await openLit(page);
    const profile = await openProfile(dialog);
    await chooseModeInProfile(profile, "Paused");

    await page.keyboard.press("Escape");
    await expect(profile).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    await expect(effectsButton(page)).toBeVisible();
    await expectModeOnButton(page, "Effects: Paused");
  },
);
