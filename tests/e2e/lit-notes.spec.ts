import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  openNewNote,
  openNewTask,
  readCanvasSize,
  waitForLanding,
} from "./open-demo";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const PHONE = { width: 390, height: 844 };
// What is left of it while its keyboard is open.
const PHONE_WITH_KEYBOARD = { width: 390, height: 430 };
const COMPUTER = { width: 1280, height: 800 };
const ERRANDS = "Today I need to buy fruit and study English.";
const CAT = "A name for the cat: Pixel";
const DRAW = "Draw a map";

async function openLit(page: Page, address = "/") {
  await page.goto(`${address}#try-lit`);
  const dialog = page.getByRole("dialog", { name: "LIT" });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await waitForLanding(page);
  return dialog;
}

async function openNotes(page: Page) {
  const dialog = await openLit(page);
  await dialog.getByRole("tab", { name: "Notes" }).click();
  return dialog;
}

const CREATE = "[aria-haspopup=menu]";
const findButton = (dialog: Locator, name: string | RegExp) =>
  dialog.getByRole("button", { name });
const findWords = (dialog: Locator, text: string) =>
  dialog.locator("[data-note] button", { hasText: text });

for (const address of ["/", "/pt"])
  for (const width of [195, 320, 1280])
    test(`spec 015, AC-6: on ${address} at ${String(width)} px every name of the navigation is whole, in one line`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 640 });
      const dialog = await openLit(page, address);
      await page.evaluate(() => document.fonts.ready);
      const tabs = await dialog.getByRole("tab").all();

      expect(tabs).toHaveLength(3);
      for (const tab of tabs) {
        const { isWhole, lines, name } = await tab.evaluate((element) => {
          const words = element.lastElementChild;
          if (!words) throw new Error("No name");
          const range = document.createRange();
          range.selectNodeContents(words);
          const own = element.getBoundingClientRect();
          const text = words.getBoundingClientRect();
          return {
            isWhole:
              element.scrollWidth <= element.clientWidth &&
              text.left >= own.left &&
              text.right <= own.right,
            lines: range.getClientRects().length,
            name: element.textContent,
          };
        });
        expect(isWhole, name).toBe(true);
        expect(lines, name).toBe(1);
        await expect(tab).toHaveAccessibleName(name);
      }
    });

test(
  "spec 015, AC-17, AC-19: LIT, with the keyboard: a note is written, corrected, archived and brought back",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openNotes(page);
    const status = dialog.getByRole("status");
    const panel = dialog.getByRole("dialog");
    const archived = findButton(dialog, /^Archived/);

    await dialog.locator(CREATE).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(panel.getByRole("textbox")).toBeFocused();
    await page.keyboard.type(DRAW);
    await page.keyboard.press("Enter");
    await page.keyboard.type("of the garden");
    await findButton(panel, "Keep").press("Enter");
    await expect(panel).toHaveCount(0);
    await expect(status).toHaveText("Note kept: Draw a map of the garden.");
    await expect(dialog.locator(CREATE)).toBeFocused();
    expect(await findWords(dialog, DRAW).innerText()).toContain(
      "Draw a map\nof the garden",
    );

    await findWords(dialog, DRAW).press("Enter");
    await panel.getByRole("textbox").fill(DRAW);
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(findWords(dialog, DRAW)).toBeFocused();
    await expect(findWords(dialog, DRAW)).toContainText("garden");

    await findButton(dialog, /^Archive Draw/).press("Enter");
    await expect(findWords(dialog, DRAW)).toHaveCount(0);
    await expect(findWords(dialog, ERRANDS)).toBeFocused();
    await expect(status).toHaveText("Draw a map of the garden: archived.");

    await archived.press("Enter");
    const back = findButton(dialog, /^Bring back/);
    await back.press("Enter");
    await expect(archived).toHaveCount(0);
    await expect(findButton(dialog, /^Archive Draw/)).toBeFocused();
    await expect(status).toHaveText(
      "Draw a map of the garden: back in your notes.",
    );
  },
);

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-19: at ${String(viewport.width)} px a double click archives one note, drawn on the group it went to`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openNotes(page);

      await findButton(dialog, /^Archive Today/).dblclick();

      await expect(dialog.locator("[data-note]")).toHaveCount(2);
      await expect.poll(() => readCanvasSize(page)).not.toEqual([0, 0]);
      await expect(findButton(dialog, "Archived (1)")).toBeInViewport({
        ratio: 1,
      });
    },
  );

test(
  "spec 015, AC-18: a note becomes a task, said and drawn on its row in Today, and the task being written stays",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openNotes(page);
    const draft = await openNewTask(dialog);
    await draft.getByRole("textbox").fill("Buy paint");
    await page.keyboard.press("Escape");

    await findButton(dialog, /^Make it a task A name/).click();
    const panel = dialog.getByRole("dialog", { name: "New task" });
    await expect(panel.getByRole("textbox")).toBeFocused();
    await expect(panel.getByRole("textbox")).toHaveValue(CAT);
    await page.keyboard.press("Enter");

    await expect(panel).toHaveCount(0);
    await expect(
      dialog.getByRole("checkbox", { name: CAT, exact: true }),
    ).toBeInViewport({ ratio: 1 });
    await expect.poll(() => readCanvasSize(page)).not.toEqual([0, 0]);
    await expect(dialog.getByRole("status")).toContainText(
      "The note is in Archived.",
    );
    await expect(dialog.getByRole("heading", { name: "Today" })).toBeFocused();

    await openNewTask(dialog);
    await expect(panel.getByRole("textbox")).toHaveValue("Buy paint");
  },
);

test(
  "spec 015: with the keyboard of a phone open, the field of a note and Keep are both in view",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE_WITH_KEYBOARD);
    const dialog = await openNotes(page);
    const panel = await openNewNote(dialog);

    await expect(panel.getByRole("textbox")).toBeInViewport({ ratio: 1 });
    await expect(findButton(panel, "Keep")).toBeInViewport({ ratio: 1 });
  },
);

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-20: at ${String(viewport.width)} px an offer is drawn and said on the screen of the assistant, once, and Planned is beside the title`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openLit(page);
      await dialog.getByRole("tab", { name: "Assistant" }).click();
      const title = dialog.getByRole("heading", { name: "Assistant" });
      const planned = dialog.getByText("Planned", { exact: true });
      const titleBox = await title.boundingBox();
      const plannedBox = await planned.boundingBox();
      if (!titleBox || !plannedBox) throw new Error("Not on the screen");
      const gap = plannedBox.x - titleBox.x - titleBox.width;
      expect(gap).toBeGreaterThan(0);
      expect(gap).toBeLessThan(24);
      await expect(dialog.getByRole("textbox")).toHaveCount(0);

      await findButton(dialog, ERRANDS).click();
      await findButton(dialog, "Add both").dblclick();

      await expect.poll(() => readCanvasSize(page)).not.toEqual([0, 0]);
      await expect(dialog.getByRole("status")).toHaveText(
        "Task added to Vigor: Buy fruit. Task added to Intelligence: Study English.",
      );
      await dialog.getByRole("tab", { name: "Today" }).click();
      await expect(
        dialog.getByRole("checkbox", { name: "Buy fruit" }),
      ).toHaveCount(1);
      await dialog.getByRole("tab", { name: "Assistant" }).click();
      await expect(findButton(dialog, "They are on your list")).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    },
  );

// Whole, under the header and over what floats.
async function expectInTheClear(
  dialog: Locator,
  place: Locator,
  isPhone: boolean,
) {
  const readBox = async (place: Locator) => {
    const box = await place.boundingBox();
    if (!box) throw new Error("Not on the screen");
    return { top: box.y, bottom: box.y + box.height };
  };
  const name = (await place.textContent()) ?? "";
  const { top, bottom } = await readBox(place);
  const level = dialog.getByRole("button", { name: /^(?:Level|Nível) / });
  expect(top, name).toBeGreaterThanOrEqual((await readBox(level)).bottom);
  if (isPhone)
    expect(bottom, name).toBeLessThanOrEqual(
      (await readBox(dialog.locator(CREATE))).top,
    );
  else await expect(place).toBeInViewport({ ratio: 1 });
}

for (const { address, phoneView } of [
  { address: "/", phoneView: "See it on a phone" },
  { address: "/pt", phoneView: "Ver no celular" },
])
  for (const { name, viewport, isPhone = true } of [
    { name: "at 195 px", viewport: { width: 195, height: 640 } },
    { name: "at 320 px", viewport: { width: 320, height: 640 } },
    { name: "at 390 px", viewport: PHONE },
    { name: "at 1280 px", viewport: COMPUTER, isPhone: false },
    { name: "in the phone view", viewport: COMPUTER },
  ])
    test(
      `spec 015, AC-20a: on ${address} ${name} every answer of the assistant takes the focus, whole and clear of what floats, and so does its button`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.setViewportSize(viewport);
        const dialog = await openLit(page, address);
        if (isPhone && viewport === COMPUTER)
          await dialog.getByText(phoneView).click();
        await dialog.getByRole("tab").last().click();
        const choices = dialog.getByRole("tabpanel").getByRole("group");
        const answer = dialog.getByRole("listitem").last();
        const offers = dialog.getByRole("listitem").getByRole("button");

        for (let left = 3; left > 0; left -= 1) {
          await expect(choices.getByRole("button")).toHaveCount(left);
          await choices.getByRole("button").first().press("Enter");
          await expect(answer.locator("p")).toBeFocused();
          await expectInTheClear(dialog, answer, isPhone);
          // The last phrase only asks.
          if (left === 1) continue;
          await page.keyboard.press("Tab");
          await expect(offers.last()).toBeFocused();
          await expectInTheClear(dialog, offers.last(), isPhone);
          await page.keyboard.press("Enter");
          await expect(offers.last()).toBeFocused();
        }
        await expect(choices).toHaveCount(0);
      },
    );
