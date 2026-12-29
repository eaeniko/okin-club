import { expect, test, type Locator, type Page } from "@playwright/test";
import { chooseModeInProfile, openProfile } from "./effects-panel";
import { addTask, waitForLanding } from "./open-demo";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const COMPUTER = { width: 1280, height: 800 };
// The smallest width with the layout of a computer.
const NARROWEST = 1024;
// AC-22: 46rem.
const LIST_WIDTH_PX = 736;
const PHONE_VIEW = "See it on a phone";
const PAGES = [
  {
    address: "/",
    list: "Today's tasks",
    tasks: ["Pay the electricity bill", "Go to the gym"],
    phoneView: PHONE_VIEW,
    lines: [
      "2 left. Which one is easiest? Start there.",
      "Just one left. No rush.",
      "All done!",
    ],
  },
  {
    address: "/pt",
    list: "Tarefas de hoje",
    tasks: ["Pagar a conta de luz", "Ir à academia"],
    phoneView: "Ver no celular",
    lines: [
      "Faltam 2. Qual é a mais fácil? Comece por ela.",
      "Só falta uma. Sem pressa.",
      "Tudo feito!",
    ],
  },
];
const [ENGLISH] = PAGES;
const [BILL, GYM] = ["Pay the electricity bill", "Go to the gym"];

async function openLit(page: Page, address = "/") {
  await page.goto(`${address}#try-lit`);
  const dialog = page.getByRole("dialog", { name: "LIT" });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await waitForLanding(page);
  // The list comes in a little past its place.
  await page.waitForFunction(
    () =>
      !document
        .getAnimations()
        .some(
          (animation) =>
            animation instanceof CSSAnimation &&
            animation.animationName === "enter",
        ),
  );
  return dialog;
}

async function readBox(place: Locator) {
  const box = await place.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

const findMenu = (dialog: Locator) => dialog.locator(".app-menu");
const findCreate = (dialog: Locator) => dialog.locator("[aria-haspopup=menu]");
// The Oki with its line, at the end of the menu.
const findCompanion = (dialog: Locator) =>
  findMenu(dialog).locator("[data-companion]");

for (const { address, list, tasks, phoneView, lines } of PAGES) {
  for (const width of [NARROWEST, COMPUTER.width, 1920])
    test(`spec 015, AC-22: on ${address} at ${String(width)} px the tasks are one column in the center, with the search above and the quest in one line below`, async ({
      page,
    }) => {
      await page.setViewportSize({ ...COMPUTER, width });
      const dialog = await openLit(page, address);
      const menu = await readBox(findMenu(dialog));
      const tasksBox = await readBox(dialog.getByRole("list", { name: list }));
      const title = await readBox(dialog.locator("[data-screen-title]"));
      const create = await readBox(findCreate(dialog));
      const search = await readBox(
        dialog.getByRole("tabpanel").getByRole("textbox"),
      );
      const quest = dialog.getByRole("tabpanel").locator("section").last();

      expect(tasksBox.width).toBeLessThanOrEqual(LIST_WIDTH_PX);
      expect(tasksBox.x).toBeGreaterThan(menu.right);
      const left = tasksBox.x - menu.right;
      const right = width - tasksBox.right;
      expect(Math.abs(left - right)).toBeLessThanOrEqual(48);
      expect(search.bottom).toBeLessThanOrEqual(tasksBox.y);
      // Create, on the line of the title and at the end of the column.
      expect(create.x).toBeGreaterThan(title.right);
      expect(create.y).toBeLessThan(title.bottom);
      expect(create.bottom).toBeGreaterThan(title.y);
      expect(create.right).toBeCloseTo(tasksBox.right, 0);
      const questBox = await readBox(quest);
      expect(questBox.y).toBeGreaterThanOrEqual(tasksBox.bottom);
      const parts = await quest.locator("> *").evaluateAll((elements) =>
        elements
          .map((element) => element.getBoundingClientRect())
          .map(({ left: start, right: end, top, height }) => ({
            start,
            end,
            middle: top + height / 2,
          }))
          .toSorted((one, other) => one.start - other.start),
      );
      expect(parts).toHaveLength(3);
      for (const [order, part] of parts.entries()) {
        expect(part.middle).toBeCloseTo(parts[0]?.middle ?? 0, 0);
        const before = parts[order - 1];
        if (before) expect(part.start).toBeGreaterThanOrEqual(before.end);
      }
      expect(
        await dialog.evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });

  test(`spec 015, AC-22: on ${address} the level is only in the header, on every screen`, async ({
    page,
  }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page, address);

    for (const tab of await dialog.getByRole("tab").all()) {
      await tab.click();
      await expect(
        dialog.getByRole("button", { name: /^(?:Level|Nível) 4/ }),
      ).toBeVisible();
      const words = await dialog.innerText();
      // Only its number, inside the badge.
      expect(words).not.toMatch(/\b(?:Level|Nível)\b/);
      expect(words.match(/^4$/gm)).toHaveLength(1);
    }
  });

  test(`spec 015, AC-23: on ${address} the Oki of the menu says what is left, and only on a computer`, async ({
    page,
  }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page, address);
    const companion = findCompanion(dialog);

    await expect(companion).toHaveText(lines[0] ?? "");
    for (const [order, name] of tasks.entries()) {
      await dialog.getByRole("checkbox", { name }).click();
      await expect(companion).toHaveText(lines[order + 1] ?? "");
    }

    await dialog.getByText(phoneView, { exact: true }).click();
    await expect(companion).toBeHidden();
    await expect(findMenu(dialog)).toBeVisible();
  });

  test(`spec 015, AC-23: on ${address} the Oki is whole under the tabs, and goes away in a menu with no room for it`, async ({
    page,
  }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page, address);
    const companion = findCompanion(dialog);
    const setTextSize = (percent: number) =>
      page.evaluate((size) => {
        document.documentElement.style.fontSize = `${String(size)}%`;
      }, percent);
    const isInPlace = async () => {
      if (!(await companion.isVisible())) return false;
      const menu = await readBox(findMenu(dialog));
      const tabs = await readBox(dialog.getByRole("tablist"));
      for (const part of [
        companion,
        companion.locator("svg"),
        companion.locator("p"),
      ]) {
        const { x, y, right, bottom } = await readBox(part);
        expect(y).toBeGreaterThanOrEqual(tabs.bottom);
        expect(bottom).toBeLessThan(menu.bottom);
        expect(x).toBeGreaterThan(menu.x);
        expect(right).toBeLessThan(menu.right);
      }
      const words = companion.locator("p");
      expect(
        await words.evaluate((element) => [
          element.scrollWidth <= element.clientWidth,
          element.scrollHeight <= element.clientHeight,
        ]),
      ).toEqual([true, true]);
      return true;
    };

    const shown: boolean[] = [];
    for (let height = 800; height >= 320; height -= 20) {
      await page.setViewportSize({ width: NARROWEST, height });
      shown.push(await isInPlace());
    }
    expect(shown[0]).toBe(true);
    expect(shown.at(-1)).toBe(false);

    // The text of the browser at 200%: the width of a computer is twice as large too.
    await page.setViewportSize({ width: NARROWEST * 2, height: 1000 });
    await setTextSize(200);
    await expect.poll(isInPlace).toBe(true);
    for (let height = 980; height >= 500; height -= 40) {
      await page.setViewportSize({ width: NARROWEST * 2, height });
      await isInPlace();
    }
    await page.setViewportSize(COMPUTER);
    await expect(companion).toBeHidden();
  });
}

type JumpWindow = Window & { menuJumps: number };

// Every movement a script starts in the menu, from the first moment of the page.
function countJumps(page: Page) {
  return page.addInitScript(() => {
    const counted = window as unknown as JumpWindow;
    counted.menuJumps = 0;
    type Start = (...options: unknown[]) => Animation;
    const animate = Reflect.get(Element.prototype, "animate") as Start;
    Reflect.set(
      Element.prototype,
      "animate",
      new Proxy(animate, {
        apply(start, element: Element, options) {
          if (element.closest(".app-menu")) counted.menuJumps += 1;
          return Reflect.apply(start, element, options);
        },
      }),
    );
  });
}

const readJumps = (page: Page) =>
  page.evaluate(() => (window as unknown as JumpWindow).menuJumps);

// What moves in the menu, by its name in the CSS; "a script" for the rest.
function readMotion(dialog: Locator) {
  return findMenu(dialog).evaluate((menu) => {
    const names = menu
      .getAnimations({ subtree: true })
      .filter((animation) => !(animation instanceof CSSTransition))
      .map((animation) =>
        animation instanceof CSSAnimation
          ? animation.animationName
          : "a script",
      );
    return [...new Set(names)].toSorted((one, other) =>
      one.localeCompare(other),
    );
  });
}

test(
  "spec 015, AC-23: in Anime the Oki of the menu jumps once for each task done, and for nothing else",
  EVERY_BROWSER,
  async ({ page }) => {
    await countJumps(page);
    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page);
    const bill = dialog.getByRole("checkbox", { name: BILL });
    expect(await readJumps(page)).toBe(0);
    expect(await readMotion(dialog)).toEqual(["blink", "breathe"]);

    await bill.click();
    await expect.poll(() => readJumps(page)).toBe(1);
    await expect.poll(() => readMotion(dialog)).toEqual(["blink", "breathe"]);

    await bill.click();
    await expect(findCompanion(dialog)).toHaveText(ENGLISH?.lines[0] ?? "");
    for (const name of ["Notes", "Assistant", "Today"])
      await dialog.getByRole("tab", { name }).click();
    for (const view of [PHONE_VIEW, "Computer"])
      await dialog.getByText(view, { exact: true }).click();
    await expect(findCompanion(dialog)).toBeVisible();
    expect(await readJumps(page)).toBe(1);

    await dialog.getByRole("checkbox", { name: GYM }).click();
    await expect.poll(() => readJumps(page)).toBe(2);
  },
);

for (const { mode, moves } of [
  { mode: "Simple", moves: ["blink"] },
  { mode: "Paused", moves: [] },
])
  test(
    `spec 015, AC-23: in ${mode} the Oki of the menu does not jump, and what moves in the menu is ${moves.join() || "nothing"}`,
    EVERY_BROWSER,
    async ({ page }) => {
      await countJumps(page);
      await page.setViewportSize(COMPUTER);
      const dialog = await openLit(page);
      const profile = await openProfile(dialog);
      await chooseModeInProfile(profile, mode);
      await page.keyboard.press("Escape");
      await expect(profile).toHaveCount(0);

      await dialog.getByRole("checkbox", { name: BILL }).click();
      await expect(findCompanion(dialog)).toHaveText(ENGLISH?.lines[1] ?? "");

      expect(await readMotion(dialog)).toEqual(moves);
      expect(await readJumps(page)).toBe(0);
    },
  );

test("spec 015, AC-23: with less motion asked of the system, nothing moves in the menu", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(COMPUTER);
  await page.goto("/#try-lit");
  const dialog = page.getByRole("dialog", { name: "LIT" });

  await dialog.getByRole("checkbox", { name: BILL }).click();

  await expect(findCompanion(dialog)).toHaveText(ENGLISH?.lines[1] ?? "");
  expect(
    await findMenu(dialog).evaluate(
      (menu) => menu.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0);
});

test(
  "spec 015, AC-23a: in the phone view the bar is at the bottom with Create over it, and a task written there is on the computer too",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page);
    await dialog.getByText(PHONE_VIEW, { exact: true }).click();
    const frame = await readBox(dialog.locator(".demo-app"));
    const bar = await readBox(findMenu(dialog));
    const create = await readBox(findCreate(dialog));

    expect(frame.width).toBe(390);
    expect(bar.x).toBeGreaterThanOrEqual(frame.x);
    expect(bar.right).toBeLessThanOrEqual(frame.right);
    expect(frame.bottom - bar.bottom).toBeCloseTo(12, 0);
    expect(create.bottom).toBeLessThanOrEqual(bar.y);
    expect(create.right).toBeLessThanOrEqual(frame.right);

    const task = await addTask(dialog, "Call the dentist");
    await dialog.getByText("Computer", { exact: true }).click();

    await expect(task).toBeVisible();
    await expect(findCompanion(dialog)).toHaveText(
      "3 left. Which one is easiest? Start there.",
    );
  },
);
