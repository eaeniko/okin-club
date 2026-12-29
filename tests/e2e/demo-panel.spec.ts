import { expect, test, type Locator, type Page } from "@playwright/test";
import { recordReaction } from "./protected-area";
import { openSampleApp } from "./sample-app/open-sample-app";
import { waitFrames } from "./wait-frames";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const PHONE = { width: 390, height: 844 };
const COMPUTER = { width: 1280, height: 1000 };
const LOW_COMPUTER = { width: 1280, height: 600 };
const SOLID = "rgb(20, 18, 31)";
const PLACE_OF_APP = ".demo-app";
const OPEN_PANEL = "Open a panel";
const OPEN_TALL_PANEL = "Open a tall panel";
const NEW_TASK = "New task";

async function readBox(place: Locator) {
  const box = await place.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return box;
}

function waitForMotion(place: Locator) {
  return place.evaluate((element) =>
    Promise.all(element.getAnimations().map(({ finished }) => finished)),
  );
}

async function openPanel(page: Page, opener = OPEN_PANEL) {
  await page.getByRole("button", { name: opener }).click();
  const panel = page.getByRole("dialog", { name: NEW_TASK });
  await expect(panel).toBeVisible();
  const surface = panel.locator(".panel-surface");
  await waitForMotion(surface);
  return { panel, surface };
}

async function seeOnPhone(dialog: Locator) {
  await dialog.getByText("See it on a phone").click();
  await expect(dialog.locator(PLACE_OF_APP)).toHaveCSS("width", "390px");
}

// A demo that closes goes back in the history, which takes a moment.
async function expectStillOpen(page: Page, dialog: Locator) {
  await waitFrames(page, 20);
  await expect(dialog).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#try-lit");
}

const closeOfStrip = (dialog: Locator) =>
  dialog.locator(".demo-strip").getByRole("button", { name: "Close" });

// A press where the button is, whatever is over it.
async function pressPlace(page: Page, place: Locator) {
  const { x, y, width, height } = await readBox(place);
  await page.mouse.click(x + width / 2, y + height / 2);
}

function readGlass(surface: Locator) {
  return surface.evaluate((element) => {
    const { backgroundColor, backdropFilter } = getComputedStyle(
      element,
      "::before",
    );
    return { backgroundColor, backdropFilter };
  });
}

test(
  "spec 015, AC-10: on a phone the panel comes from the bottom, as wide as the app",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    await openSampleApp(page);

    const { surface } = await openPanel(page);

    const box = await readBox(surface);
    expect(box.x).toBe(0);
    expect(box.width).toBe(PHONE.width);
    expect(box.y + box.height).toBeCloseTo(PHONE.height, 0);
    expect(box.y).toBeGreaterThan(PHONE.height / 2);
  },
);

test(
  "spec 015, AC-10: on a computer the panel is a window in the middle of the app",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openSampleApp(page);
    const app = await readBox(dialog.locator(PLACE_OF_APP));

    const { surface } = await openPanel(page);

    const box = await readBox(surface);
    expect(box.width).toBe(512);
    expect(box.x + box.width / 2).toBeCloseTo(app.x + app.width / 2, 0);
    expect(box.y + box.height / 2).toBeCloseTo(app.y + app.height / 2, 0);
  },
);

for (const viewport of [COMPUTER, LOW_COMPUTER])
  test(
    `spec 015, AC-23a: at ${String(viewport.width)} by ${String(viewport.height)} the panel stays inside the shape of the phone, to the pixel`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openSampleApp(page);
      await seeOnPhone(dialog);
      const app = await readBox(dialog.locator(PLACE_OF_APP));

      const { panel, surface } = await openPanel(page, OPEN_TALL_PANEL);

      expect(await readBox(panel)).toEqual(app);
      const box = await readBox(surface);
      expect(box.x).toBe(app.x);
      expect(box.width).toBe(app.width);
      expect(box.y).toBeGreaterThan(app.y);
      expect(box.y + box.height).toBeCloseTo(app.y + app.height, 1);
      await expect(panel).toHaveCSS("border-radius", "40px");
    },
  );

// As Safari on an iPhone: the page keeps its size, and only the part of it that shows gets smaller. No browser here has a
// keyboard that does it.
async function fakeKeyboard(page: Page) {
  await page.addInitScript(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let hidden = 0;
    Object.defineProperty(viewport, "height", {
      get: () => window.innerHeight - hidden,
    });
    window.addEventListener("fake-keyboard", (event) => {
      hidden = Number((event as CustomEvent).detail);
      viewport.dispatchEvent(new Event("resize"));
    });
  });
  return (height: number) =>
    page.evaluate((detail) => {
      window.dispatchEvent(new CustomEvent("fake-keyboard", { detail }));
    }, height);
}

for (const { place, viewport, button } of [
  { place: "a phone", viewport: PHONE, button: OPEN_PANEL },
  { place: "a phone", viewport: PHONE, button: OPEN_TALL_PANEL },
  { place: "the phone view", viewport: LOW_COMPUTER, button: OPEN_PANEL },
])
  test(
    `spec 015: on ${place}, "${button}" keeps the end of the panel over a keyboard that only covers the page`,
    EVERY_BROWSER,
    async ({ page }) => {
      const KEYBOARD = 250;
      const setKeyboard = await fakeKeyboard(page);
      await page.setViewportSize(viewport);
      const dialog = await openSampleApp(page);
      if (viewport !== PHONE) await seeOnPhone(dialog);
      const app = await readBox(dialog.locator(PLACE_OF_APP));
      const { surface } = await openPanel(page, button);
      const before = await readBox(surface);
      const readEnd = async () => {
        const { y, height } = await readBox(surface);
        return y + height;
      };

      await setKeyboard(KEYBOARD);
      expect(await readEnd()).toBeCloseTo(viewport.height - KEYBOARD, 0);
      expect((await readBox(surface)).y).toBeGreaterThan(app.y);

      await setKeyboard(0);
      expect(await readBox(surface)).toEqual(before);
    },
  );

for (const viewport of [PHONE, LOW_COMPUTER])
  test(
    `spec 015, AC-10: at ${String(viewport.width)} px a panel taller than the screen scrolls inside, with its title and X in view`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openSampleApp(page);
      const app = await readBox(dialog.locator(PLACE_OF_APP));

      const { panel } = await openPanel(page, OPEN_TALL_PANEL);
      const last = panel.getByText("Line 40");
      await last.scrollIntoViewIfNeeded();

      await expect(last).toBeInViewport({ ratio: 1 });
      const close = panel.getByRole("button", { name: "Close the panel" });
      await expect(close).toBeInViewport({ ratio: 1 });
      expect((await readBox(close)).y).toBeGreaterThan(app.y);
      const { width, height } = await readBox(close);
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
    },
  );

test(
  "spec 015: Esc closes the panel and keeps the demo, and the next Esc closes the demo",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openSampleApp(page);
    const { panel } = await openPanel(page);
    await expect(panel.getByRole("textbox")).toBeFocused();
    await page.keyboard.type("Study");

    await page.keyboard.press("Escape");

    await expect(panel).toHaveCount(0);
    await expectStillOpen(page, dialog);
    await expect(
      dialog.getByRole("button", { name: OPEN_PANEL }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  },
);

test(
  "spec 015: with what opened the panel gone, the focus goes to the title of the screen",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openSampleApp(page);
    const { panel } = await openPanel(page, "Open and leave");

    await panel.getByRole("button", { name: "Close the panel" }).click();

    await expect(panel).toHaveCount(0);
    await expect(dialog.getByRole("heading", { name: "Today" })).toBeFocused();
  },
);

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, decision 2: at ${String(viewport.width)} px, with the panel open, a press on Close of the strip closes only the panel`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openSampleApp(page);
      const { panel, surface } = await openPanel(page);

      // Inside it nothing closes.
      await surface.getByRole("heading").click();
      await expect(panel).toBeVisible();
      await pressPlace(page, closeOfStrip(dialog));

      await expect(panel).toHaveCount(0);
      await expectStillOpen(page, dialog);
      await closeOfStrip(dialog).click();
      await expect(dialog).toHaveCount(0);
    },
  );

test(
  "spec 015, AC-23a: with a panel open, a press on the switch closes it and keeps the view",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openSampleApp(page);
    const { panel } = await openPanel(page);

    await pressPlace(page, dialog.getByText("See it on a phone"));

    await expect(panel).toHaveCount(0);
    await expect(dialog.getByRole("radio", { name: "Computer" })).toBeChecked();
  },
);

test(
  "spec 015, decision 3: a result inside the panel is told there, and drawn at its button in the phone view",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openSampleApp(page);
    await seeOnPhone(dialog);
    // The canvas of the demo comes last; the one of the panel is the first of the page while it is open.
    const { panel } = await openPanel(page);
    const canvas = panel.locator("canvas");
    await expect(canvas).toHaveCount(1);
    const rest = panel.getByRole("button", { name: "Use a rest day" });

    const { drawings } = await recordReaction(rest);

    expect(drawings.length).toBeGreaterThan(0);
    expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);
    await expect(panel.getByRole("status")).toHaveText("One rest day used.");
    expect(
      await canvas.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return { x, y, width, height };
      }),
    ).toEqual({ x: 0, y: 0, ...COMPUTER });
  },
);

test("spec 015, AC-24a: the panel is glass, and solid for who asked the system for it", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await openSampleApp(page);
  const { surface } = await openPanel(page);

  const glass = await readGlass(surface);
  expect(glass.backdropFilter).toBe("blur(16px)");
  expect(glass.backgroundColor).not.toBe(SOLID);

  await page.emulateMedia({ contrast: "more" });
  expect(await readGlass(surface)).toEqual({
    backgroundColor: SOLID,
    backdropFilter: "none",
  });
  await page.emulateMedia({ contrast: null, forcedColors: "active" });
  const forced = await readGlass(surface);
  expect(forced.backdropFilter).toBe("none");
  expect(forced.backgroundColor).not.toMatch(/\/|rgba/);
  await page.emulateMedia({ forcedColors: null });

  // Playwright has no name for this one.
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
  });
  expect(await readGlass(surface)).toEqual({
    backgroundColor: SOLID,
    backdropFilter: "none",
  });
});

test("spec 015, AC-24a: in a browser that does not blur, the panel is solid", async ({
  page,
}) => {
  let changed = 0;
  await page.route("**/*.css", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replaceAll(
      /@supports [^{]*backdrop-filter[^{]*\{/g,
      () => {
        changed += 1;
        return "@supports (display: no-such-value) {";
      },
    );
    await route.fulfill({ response, body });
  });
  await page.setViewportSize(PHONE);
  await openSampleApp(page);

  const { surface } = await openPanel(page);

  expect(changed).toBeGreaterThan(0);
  expect(await readGlass(surface)).toEqual({
    backgroundColor: SOLID,
    backdropFilter: "none",
  });
});

const findMenu = (dialog: Locator) =>
  dialog.locator(".glass", { has: dialog.page().getByRole("tablist") });
// On a phone it is called "Close" while its menu is open.
const findCreate = (dialog: Locator) => dialog.locator("[aria-haspopup=menu]");
const findNotes = (dialog: Locator) =>
  dialog.getByRole("tab", { name: "Notes" });
const findScroller = (dialog: Locator) =>
  dialog.getByRole("group", { name: "Sample", exact: true });

function scrollToTheEnd(dialog: Locator) {
  return findScroller(dialog).evaluate((element) => {
    element.scrollTop = element.scrollHeight;
    return element.scrollTop;
  });
}

for (const view of ["phone", "phone view"])
  test(
    `spec 015, AC-6, AC-9: on a ${view} the bar floats at the bottom of the app, and Create over it, at the right`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(view === "phone" ? PHONE : COMPUTER);
      const dialog = await openSampleApp(page);
      if (view !== "phone") await seeOnPhone(dialog);
      const app = await readBox(dialog.locator(PLACE_OF_APP));
      const menu = findMenu(dialog);
      const create = findCreate(dialog);

      const bar = await readBox(menu);
      const button = await readBox(create);
      expect(bar.x - app.x).toBeCloseTo(12, 0);
      expect(app.x + app.width - bar.x - bar.width).toBeCloseTo(12, 0);
      expect(app.y + app.height - bar.y - bar.height).toBeCloseTo(12, 0);
      expect(app.x + app.width - button.x - button.width).toBeCloseTo(12, 0);
      expect(button.y + button.height).toBeLessThan(bar.y);
      await expect(menu.getByRole("button")).toHaveCount(0);
      for (const tab of await menu.getByRole("tab").all()) {
        const { width, height } = await readBox(tab);
        expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
      }

      expect(await scrollToTheEnd(dialog)).toBeGreaterThan(0);
      await waitFrames(page, 2);
      expect(await readBox(menu)).toEqual(bar);
      expect(await readBox(create)).toEqual(button);
      const last = await readBox(dialog.getByText(/^Line 40/));
      expect(last.y + last.height).toBeLessThanOrEqual(button.y);

      // A screen with nothing to scroll.
      await findNotes(dialog).click();
      expect(await readBox(menu)).toEqual(bar);
      expect(await readBox(create)).toEqual(button);
    },
  );

test(
  "spec 015, AC-6, AC-9: on a computer the menu is at the left, whole, and Create beside the title",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openSampleApp(page);
    const app = await readBox(dialog.locator(PLACE_OF_APP));
    const menu = findMenu(dialog);

    const column = await readBox(menu);
    expect(column.x).toBe(16);
    expect(column.y - app.y).toBeCloseTo(16, 0);
    expect(app.y + app.height - column.y - column.height).toBeCloseTo(16, 0);
    const title = await readBox(dialog.getByRole("heading", { name: "Today" }));
    const create = await readBox(findCreate(dialog));
    expect(title.x).toBeGreaterThanOrEqual(column.x + column.width + 16);
    expect(create.x).toBeGreaterThan(title.x + title.width);
    expect(create.y + create.height / 2).toBeCloseTo(
      title.y + title.height / 2,
      0,
    );
    await expect(menu.getByText("Two left.")).toBeVisible();

    await scrollToTheEnd(dialog);
    await waitFrames(page, 2);
    expect(await readBox(menu)).toEqual(column);
    await expect(dialog.getByText(/^Line 40/)).toBeInViewport({ ratio: 1 });
  },
);

test(
  "spec 015, AC-6: the arrows, Home and End choose the screen in both looks",
  EVERY_BROWSER,
  async ({ page }) => {
    for (const viewport of [PHONE, COMPUTER]) {
      await page.setViewportSize(viewport);
      const dialog = await openSampleApp(page);
      const tab = (name: string) => dialog.getByRole("tab", { name });
      await tab("Today").focus();

      for (const [key, name] of [
        ["ArrowRight", "Notes"],
        ["ArrowDown", "Achievements"],
        ["ArrowRight", "Today"],
        ["ArrowUp", "Achievements"],
        ["ArrowLeft", "Notes"],
        ["Home", "Today"],
        ["End", "Achievements"],
      ] as const) {
        await page.keyboard.press(key);
        await expect(tab(name)).toBeFocused();
        await expect(tab(name)).toHaveAttribute("aria-selected", "true");
        await expect(
          dialog.getByRole("heading", { level: 3, name }),
        ).toBeVisible();
      }
      await page.goto("about:blank");
    }
  },
);

for (const width of [195, 320, 390])
  test(`spec 015, AC-6: at ${String(width)} px every screen has its place in the bar and no name goes past it`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 640 });
    const dialog = await openSampleApp(page);

    for (const tab of await dialog.getByRole("tab").all()) {
      const { isWhole, name } = await tab.evaluate((element) => ({
        isWhole: element.scrollWidth <= element.clientWidth,
        name: element.textContent,
      }));
      expect(isWhole, name).toBe(true);
    }
    await findCreate(dialog).click();
    const menu = await readBox(dialog.getByRole("menu"));
    expect(menu.x).toBeGreaterThanOrEqual(0);
    expect(menu.x + menu.width).toBeLessThanOrEqual(width);
  });

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-10: at ${String(viewport.width)} px the menu of Create works with the keyboard, and each item opens its panel`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openSampleApp(page);
      const create = findCreate(dialog);
      const menu = dialog.getByRole("menu", { name: "Create" });
      const item = (name: string) => menu.getByRole("menuitem", { name });
      await create.focus();

      await page.keyboard.press("Enter");
      await expect(item(NEW_TASK)).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item("New note")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menu).toHaveCount(0);
      await expectStillOpen(page, dialog);
      await expect(create).toBeFocused();

      await page.keyboard.press("Enter");
      await page.keyboard.press("End");
      await page.keyboard.press("Enter");
      const panel = page.getByRole("dialog", { name: NEW_TASK });
      await expect(panel.getByRole("textbox")).toBeFocused();
      await expect(menu).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      await expectStillOpen(page, dialog);
      await expect(create).toBeFocused();
    },
  );

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-10: at ${String(viewport.width)} px a press outside the menu of Create closes only the menu`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const dialog = await openSampleApp(page);
      const create = findCreate(dialog);
      const menu = dialog.getByRole("menu");
      const outside = [
        closeOfStrip(dialog),
        findNotes(dialog),
        dialog.getByRole("button", { name: OPEN_PANEL }),
      ];

      for (const place of outside) {
        await create.click();
        await expect(menu).toBeVisible();
        await expect(create).toHaveText(
          viewport === PHONE ? "Close" : "Create",
          { useInnerText: true },
        );
        const box = await readBox(menu);
        const button = await readBox(create);
        // Next to the button, over it on a phone and under it on a computer.
        const gap =
          viewport === PHONE
            ? button.y - box.y - box.height
            : box.y - button.y - button.height;
        expect(gap).toBeCloseTo(8, 0);

        await pressPlace(page, place);

        await expect(menu).toHaveCount(0);
        await expectStillOpen(page, dialog);
        await expect(create).toBeFocused();
        await expect(page.getByRole("dialog", { name: NEW_TASK })).toHaveCount(
          0,
        );
        await expect(
          dialog.getByRole("tab", { name: "Today" }),
        ).toHaveAttribute("aria-selected", "true");
      }
    },
  );

for (const viewport of [PHONE, COMPUTER])
  test(`spec 015, AC-24a: at ${String(viewport.width)} px the navigation and the menu of Create are glass, and solid with more contrast`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const dialog = await openSampleApp(page);
    await findCreate(dialog).click();

    for (const surface of [findMenu(dialog), dialog.getByRole("menu")]) {
      await page.emulateMedia({ contrast: null });
      expect((await readGlass(surface)).backdropFilter).toBe("blur(16px)");
      await page.emulateMedia({ contrast: "more" });
      expect(await readGlass(surface)).toEqual({
        backgroundColor: SOLID,
        backdropFilter: "none",
      });
    }
  });

test(
  "spec 015, AC-9: on a phone, what gets the focus never stops under the bar or under Create",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openSampleApp(page);
    const create = await readBox(findCreate(dialog));
    const mark = (line: number) =>
      dialog.getByRole("button", {
        name: `Mark Line ${String(line)}`,
        exact: true,
      });
    await dialog.getByRole("button", { name: "Open and leave" }).focus();

    for (let line = 1; line <= 20; line += 1) {
      await page.keyboard.press("Tab");
      await expect(mark(line)).toBeFocused();
      const { y, height } = await readBox(mark(line));
      expect(y + height).toBeLessThanOrEqual(create.y);
    }
  },
);
