import { expect, test, type Locator, type Page } from "@playwright/test";
import { readBrokenWords } from "./broken-words";
import {
  addTask,
  findWords,
  openNewTask,
  readCanvasSize,
  waitForLanding,
} from "./open-demo";
import { waitFrames } from "./wait-frames";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const PHONE = { width: 390, height: 844 };
// What is left of it while its keyboard is open.
const PHONE_WITH_KEYBOARD = { width: 390, height: 430 };
const COMPUTER = { width: 1280, height: 800 };
const MOST_TAB_STOPS = 20;
const GYM = "Go to the gym";
const BILL = "Pay the electricity bill";
const DENTIST = "Call the dentist";
const STUDY = "Study English";
const TASKS = [
  { address: "/", names: [BILL, GYM, "Read ten pages", "Run 3 km"] },
  {
    address: "/pt",
    names: [
      "Pagar a conta de luz",
      "Ir à academia",
      "Ler dez páginas",
      "Correr 3 km",
    ],
  },
];

async function openLit(page: Page, address = "/") {
  await page.goto(`${address}#try-lit`);
  const dialog = page.getByRole("dialog", { name: "LIT" });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await waitForLanding(page);
  await waitForMotion(dialog.locator(".enter"));
  return dialog;
}

async function readBox(place: Locator) {
  const box = await place.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

function waitForMotion(place: Locator) {
  return place.evaluate((element) =>
    Promise.all(element.getAnimations().map(({ finished }) => finished)),
  );
}

const waitForEntrance = (panel: Locator) =>
  waitForMotion(panel.locator(".panel-surface"));

const findButton = (place: Locator, name: string) =>
  place.getByRole("button", { name, exact: true });

test(
  "spec 015: with the keyboard of a phone open, the field and Add are both in view, and nothing covers what has the focus",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE_WITH_KEYBOARD);
    const dialog = await openLit(page);
    const panel = await openNewTask(dialog);
    await waitForEntrance(panel);
    const field = panel.getByRole("textbox");
    const add = findButton(panel, "Add");
    await expect(field).toBeInViewport({ ratio: 1 });
    await expect(add).toBeInViewport({ ratio: 1 });

    await findButton(panel, "More options").click();
    await field.focus();
    await expect(field).toBeInViewport({ ratio: 1 });
    await expect(add).toBeInViewport({ ratio: 1 });

    const reached = new Set<string>();
    for (const key of ["Tab", "Shift+Tab"])
      for (let step = 0; step < MOST_TAB_STOPS; step += 1) {
        await page.keyboard.press(key);
        const row = panel.locator("form > :not(.sticky) button:focus");
        if ((await row.count()) === 0) continue;
        await waitFrames(page, 2);
        const { y, bottom } = await readBox(row);
        const name = await row.innerText();
        const end = await readBox(panel.locator("form > .sticky"));
        const title = await readBox(panel.getByRole("heading"));
        expect(bottom, name).toBeLessThanOrEqual(end.y);
        expect(y, name).toBeGreaterThanOrEqual(title.bottom);
        reached.add(name);
      }
    expect(reached.size).toBe(5);
  },
);

for (const { address, names } of TASKS)
  for (const width of [195, 390, 1280])
    test(`spec 015, AC-13: on ${address} at ${String(width)} px the box and the words of a task are two areas of 44 px, one beside the other`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      const dialog = await openLit(page, address);

      for (const name of names) {
        const box = await readBox(
          dialog.getByRole("checkbox", { name, exact: true }),
        );
        const words = await readBox(findWords(dialog, name));
        for (const { width: across, height } of [box, words])
          expect(Math.min(across, height)).toBeGreaterThanOrEqual(44);
        expect(box.right).toBeLessThanOrEqual(words.x);
      }
    });

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-13: at ${String(viewport.width)} px a double click on the words opens the task and keeps it open, and the box alone finishes it`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openLit(page);
      const box = dialog.getByRole("checkbox", { name: GYM });

      await findWords(dialog, GYM).dblclick();
      const panel = dialog.getByRole("dialog", { name: "Edit task" });
      await waitFrames(page, 20);
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("textbox")).toHaveValue(GYM);
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      await expect(box).not.toBeChecked();

      await box.click();
      await expect(box).toBeChecked();
      await expect(panel).toHaveCount(0);
    },
  );

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-11: at ${String(viewport.width)} px a double click on Add creates one task, drawn and said on its row after the panel is gone`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openLit(page);
      // From the end of the list, where the first row does not show.
      await dialog.locator(".demo-app > *").evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
      const panel = await openNewTask(dialog);
      await panel.getByRole("textbox").fill(DENTIST);
      await waitForEntrance(panel);

      await findButton(panel, "Add").dblclick();

      await expect(panel).toHaveCount(0);
      const task = dialog.getByRole("checkbox", { name: DENTIST });
      await expect(task).toHaveCount(1);
      await expect.poll(() => readCanvasSize(page)).not.toEqual([0, 0]);
      await expect(dialog.getByRole("status")).toContainText(DENTIST);
      await expect(task).toBeInViewport({ ratio: 1 });
      await expect(dialog.getByRole("menu")).toHaveCount(0);
      const create = dialog.locator("[aria-haspopup=menu]");
      await expect(create).toBeFocused();
      const row = await readBox(findWords(dialog, DENTIST));
      const level = await readBox(
        dialog.getByRole("button", { name: /^Level/ }),
      );
      expect(row.y).toBeGreaterThanOrEqual(level.bottom);
    },
  );

for (const { address } of TASKS)
  test(`spec 015, AC-12: at 195 px on ${address} no word breaks in the choices of the attribute, and all fit`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 195, height: 640 });
    const dialog = await openLit(page, address);
    await findWords(dialog, "").first().click();
    await dialog
      .getByRole("button", { name: /^(?:Attribute|Atributo)/ })
      .click();
    // The longest one is the chosen one, which has a mark at its end.
    const automatic = dialog.getByRole("button", { name: /^Autom/ });
    await expect(automatic).toHaveAttribute("aria-pressed", "true");

    const choices = dialog.getByRole("group", {
      name: /^(?:Attribute|Atributo)/,
    });
    expect(await readBrokenWords(choices)).toEqual([]);
    for (const choice of await choices.getByRole("button").all()) {
      const { x, right } = await readBox(choice);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(195);
    }
  });

test(
  "spec 015, AC-14: a task for tomorrow is drawn on its row there, clear of what floats, and has no box",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 });
    const dialog = await openLit(page);
    const panel = await openNewTask(dialog);
    await panel.getByRole("textbox").fill(STUDY);
    await findButton(panel, "More options").click();
    await panel.getByRole("button", { name: /^When/ }).click();
    await findButton(dialog, "Tomorrow").click();
    await findButton(panel, "Add").click();

    const words = findWords(dialog, STUDY);
    await expect(dialog.getByRole("status")).toContainText(
      "Task added for tomorrow: Study English.",
    );
    await expect(words).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole("checkbox", { name: STUDY })).toHaveCount(0);
    const create = await readBox(dialog.locator("[aria-haspopup=menu]"));
    expect((await readBox(words)).bottom).toBeLessThanOrEqual(create.y);
  },
);

test("spec 015: on a phone a new row does not push the first task down", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  const dialog = await openLit(page);
  const readTop = async (name: string) =>
    (await readBox(findWords(dialog, name))).y;
  const before = await readTop(BILL);

  // The row answers with a movement once the panel is gone: where it stands is only known after that.
  await addTask(dialog, DENTIST);
  await expect(dialog.getByRole("status")).toContainText(/^Task added to /);
  await waitForMotion(
    dialog.locator(".press", { has: findWords(page, DENTIST) }),
  );

  expect(await readTop(DENTIST)).toBe(before);
});
