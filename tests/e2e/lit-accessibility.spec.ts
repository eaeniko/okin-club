import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { openProfile } from "./effects-panel";
import { addTask, findWords, openNewNote, openNewTask } from "./open-demo";
import { checkAxe, checkFit, DEMO_WIDTHS, openDemo } from "./screen-checks";

// Every screen and every panel of LIT, with all that each one can open: it fits, and axe finds nothing (spec 015, "What must not break").
const SCREEN_HEIGHT = 640;
// The most letters a task can have, with no space between them.
const LONG_WORD_LENGTH = 60;
const LONGEST_TASK = "a".repeat(LONG_WORD_LENGTH);
const MANY_TASKS = 30;
const SAMPLE_NOTES = 3;
const SAMPLE_FOLDERS = 2;
const MOST_FOLDERS = 12;

const PAGES = [
  { address: "/", badDay: "What if today goes wrong?" },
  { address: "/pt", badDay: "E se hoje der tudo errado?" },
];
const TASK_OPTIONS = [
  /^(?:When|Quando)/,
  /^(?:Reminder|Lembrete)/,
  /^(?:Repeat|Repetir)/,
  /^(?:Subtasks|Subtarefas)/,
  /^(?:Attribute|Atributo)/,
];
const BACK = /^(?:Back|Voltar)$/;
const PROFILE = /^(?:Your profile|Seu perfil)$/;
const BELL = /^(?:Reminders|Lembretes)/;
const ACHIEVEMENTS = /^(?:Achievements|Conquistas)/;
const PROFILE_ROWS = [
  /^(?:Free days|Dias livres)/,
  /^(?:Mode|Modo)/,
  /^(?:Effects|Efeitos)/,
];

type Look = (dialog: Locator, width: number) => Promise<void>;
type Colors = Readonly<{
  name: string;
  widths: readonly number[];
  prepare: (page: Page) => Promise<void>;
  look: Look;
}>;

const COLORS: readonly Colors[] = [
  {
    name: "it fits, and axe finds nothing",
    widths: DEMO_WIDTHS,
    prepare: () => Promise.resolve(),
    async look(dialog, width) {
      await checkFit(dialog, width);
      await checkAxe(dialog.page());
    },
  },
  {
    // Nothing but the colors changes: one width of each layout, and only the rule about them.
    name: "every text shows with the colors of the system",
    widths: [390, 1280],
    async prepare(page) {
      await page.emulateMedia({ forcedColors: "active" });
      // axe reads the color of a text from this property, where Chromium still says the one of the site.
      await page.addInitScript(() => {
        const read = Reflect.get(
          CSSStyleDeclaration.prototype,
          "getPropertyValue",
        );
        CSSStyleDeclaration.prototype.getPropertyValue = function (name) {
          const isText = name === "-webkit-text-fill-color";
          return read.call(this, isText ? "color" : name);
        };
      });
    },
    async look(dialog) {
      const { violations, incomplete } = await new AxeBuilder({
        page: dialog.page(),
      })
        .withRules(["color-contrast"])
        .analyze();
      // A text with the very color of what is behind it is only a doubt for axe.
      const hidden = incomplete
        .flatMap(({ nodes }) => nodes)
        .filter(({ any }) => JSON.stringify(any).includes("equalRatio"));
      expect(violations).toEqual([]);
      expect(hidden).toEqual([]);
    },
  },
];

type Visit = Readonly<{
  page: Page;
  dialog: Locator;
  // The field of the panel that is open.
  field: Locator;
  badDay: string;
  look: () => Promise<void>;
  press: (name: RegExp) => Promise<void>;
}>;

async function visitToday({ page, dialog, field, look, press }: Visit) {
  await look();
  await dialog.locator("[aria-haspopup=menu]").click();
  await expect(dialog.getByRole("menuitem")).toHaveCount(2);
  await look();
  await page.keyboard.press("Escape");

  const panel = await openNewTask(dialog);
  await field.press("Enter");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await look();
  await field.fill(LONGEST_TASK);
  await press(/^(?:More|Mais)/);
  await look();
  for (const name of TASK_OPTIONS) {
    // Inside the panel: the bell behind it has almost the same name.
    await panel.getByRole("button", { name }).click();
    await expect(panel).toHaveCount(0);
    await look();
    await press(BACK);
  }
  await field.press("Enter");
  await expect(panel).toHaveCount(0);
  await look();
  await findWords(dialog, LONGEST_TASK).click();
  await expect(field).toHaveValue(LONGEST_TASK);
  await look();

  await page.keyboard.press("Escape");
  for (const query of ["aaa", "zebra"]) {
    await dialog.getByRole("textbox").fill(query);
    await look();
  }
}

async function visitProfile({ dialog, badDay, look, press }: Visit) {
  const profile = await openProfile(dialog);
  await look();
  for (const name of PROFILE_ROWS) {
    await press(name);
    await expect(dialog.getByRole("dialog", { name: PROFILE })).toHaveCount(0);
    const question = dialog.getByRole("button", { name: badDay });
    if ((await question.count()) > 0) await question.click();
    await look();
    await press(BACK);
  }
  await profile.press("Escape");

  await press(BELL);
  await look();
  await dialog.getByRole("dialog", { name: BELL }).press("Escape");

  await openProfile(dialog);
  await press(ACHIEVEMENTS);
  await expect(
    dialog.getByRole("heading", { name: ACHIEVEMENTS }),
  ).toBeFocused();
  await look();
}

async function visitNotes({ page, dialog, field, look, press }: Visit) {
  await dialog.getByRole("tab").nth(1).click();
  await look();

  const panel = await openNewNote(dialog);
  await press(/^(?:Keep|Guardar)$/);
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await look();
  await field.fill(`${"w".repeat(LONG_WORD_LENGTH)}\n\n1`);
  await press(/^(?:Folder|Pasta): /);
  await look();
  await press(BACK);
  await press(/^(?:Keep|Guardar)$/);
  await expect(panel).toHaveCount(0);
  await look();
  await findWords(dialog, "w").click();
  await expect(field).toHaveValue(/^w/);
  await look();
  await page.keyboard.press("Escape");

  for (let count = SAMPLE_FOLDERS; count < MOST_FOLDERS; count += 1) {
    await press(/^(?:New folder|Nova pasta)$/);
    if (count === SAMPLE_FOLDERS) await look();
    await field.fill(`${String(count)}${"W".repeat(LONG_WORD_LENGTH)}`);
    await field.press("Enter");
    await expect(field).toHaveCount(0);
  }
  await expect(dialog.getByText(/^(?:Up to|Até) 12/)).toBeVisible();
  await look();
  await press(/^(?:All|Todas)$/);
  for (let left = SAMPLE_NOTES + 1; left > 0; left -= 1)
    await press(/^(?:Archive|Arquivar) /);
  await press(/^(?:Archived|Arquivadas)/);
  await look();
  for (const query of ["w", "zebra"]) {
    await dialog.getByRole("textbox").fill(query);
    await look();
  }
}

async function visitAssistant({ dialog, look }: Visit) {
  await dialog
    .getByRole("checkbox", { name: /electricity|conta de luz/ })
    .click();
  await addTask(dialog, LONGEST_TASK);
  await dialog.getByRole("tab").last().click();
  await look();

  const choices = dialog.getByRole("tabpanel").getByRole("group");
  for (let left = 3; left > 0; left -= 1) {
    await choices.getByRole("button").last().click();
    await expect(choices.getByRole("button")).toHaveCount(left - 1);
    await look();
  }
  await expect(dialog.getByRole("listitem")).toContainText([LONGEST_TASK]);
  const offers = dialog.getByRole("listitem").getByRole("button");
  for (const offer of await offers.all()) await offer.click();
  await look();
}

const VISITS = [
  { name: "Today, the menu and the panel of a task", visit: visitToday },
  { name: "the profile, the bell and the achievements", visit: visitProfile },
  { name: "the notes and their panels", visit: visitNotes },
  { name: "the assistant after each answer", visit: visitAssistant },
];

async function openLit(page: Page, address: string, width: number) {
  await page.setViewportSize({ width, height: SCREEN_HEIGHT });
  const dialog = await openDemo(page, address, "LIT");
  await page.evaluate(() => document.fonts.ready);
  return dialog;
}

// Each visit is long, and none needs another one.
test.describe.configure({ mode: "parallel" });
// Paused from the start: nothing is caught halfway through a transition.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const CASES = COLORS.flatMap(({ widths, ...colors }) =>
  widths.flatMap((width) =>
    VISITS.map((place) => ({ ...colors, width, place })),
  ),
);

for (const { address, badDay } of PAGES)
  for (const { name, width, place, prepare, look } of CASES)
    test(`spec 015: LIT on ${address} at ${String(width)} px, ${place.name}: ${name}`, async ({
      page,
    }) => {
      await prepare(page);
      const dialog = await openLit(page, address, width);
      await place.visit({
        page,
        dialog,
        field: dialog.getByRole("dialog").getByRole("textbox"),
        badDay,
        look: () => look(dialog, width),
        press: (button) =>
          dialog.getByRole("button", { name: button }).first().click(),
      });
    });

for (const { address } of PAGES)
  test(`spec 015: LIT on ${address} with 30 tasks, one of them a word of 60 letters: axe, nothing is cut, and the header and the bar stay`, async ({
    page,
  }) => {
    const dialog = await openLit(page, address, 390);
    const rows = dialog.locator("[data-task]");
    for (let count = await rows.count(); count < MANY_TASKS; count += 1) {
      const panel = await openNewTask(dialog);
      const field = panel.getByRole("textbox");
      const isLast = count === MANY_TASKS - 1;
      await field.fill(isLast ? LONGEST_TASK : `${String(count)} km`);
      await field.press("Enter");
      await expect(panel).toHaveCount(0);
    }
    await expect(rows).toHaveCount(MANY_TASKS);

    const scroller = dialog.locator(".demo-app > *");
    for (const width of DEMO_WIDTHS) {
      await page.setViewportSize({ width, height: SCREEN_HEIGHT });
      const scrolled = await scroller.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        return element.scrollTop;
      });
      expect(scrolled).toBeGreaterThan(SCREEN_HEIGHT);
      for (const floating of [
        dialog.locator(".demo-strip"),
        dialog.getByRole("button", { name: /^(?:Level|Nível) / }),
        dialog.locator(".app-menu"),
      ])
        await expect(floating).toBeInViewport({ ratio: 1 });
      await checkFit(dialog, width);
      await checkAxe(page);
    }
  });

for (const colorScheme of ["light", "dark"] as const)
  test(`spec 015: with the colors of the system, ${colorScheme}, the create button has an edge that shows, and a free day of the week can be read`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active", colorScheme });
    const dialog = await openLit(page, "/", 390);
    const create = dialog.locator("[aria-haspopup=menu]");

    await expect(create).toHaveCSS("border-top-width", "1px");
    const button = await create.evaluate((element) => {
      const { borderTopColor, color, backgroundColor } =
        getComputedStyle(element);
      return { borderTopColor, color, backgroundColor };
    });
    // The one of the text of a button: it always shows over the button and over the page.
    expect(button.borderTopColor).toBe(button.color);
    expect(button.borderTopColor).not.toBe(button.backgroundColor);

    const profile = await openProfile(dialog);
    const free = profile
      .getByRole("listitem")
      .filter({ hasText: "Saturday: free" });
    const mark = await free.locator("path").evaluate((path) => {
      const probe = document.createElement("span");
      probe.style.color = "Canvas";
      path.closest("li")?.append(probe);
      const canvas = getComputedStyle(probe).color;
      probe.remove();
      const word = path.closest("svg")?.nextElementSibling ?? path;
      const { fill } = getComputedStyle(path);
      return { fill, canvas, text: getComputedStyle(word).color };
    });
    expect(mark.fill).toBe(mark.canvas);
    expect(mark.fill).not.toBe(mark.text);
  });
