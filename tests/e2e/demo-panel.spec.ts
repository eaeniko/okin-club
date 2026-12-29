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

async function openPanel(page: Page, opener = "Open a panel") {
  await page.getByRole("button", { name: opener }).click();
  const panel = page.getByRole("dialog", { name: "New task" });
  await expect(panel).toBeVisible();
  const surface = panel.locator(".glass");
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

      const { panel, surface } = await openPanel(page, "Open a tall panel");

      expect(await readBox(panel)).toEqual(app);
      const box = await readBox(surface);
      expect(box.x).toBe(app.x);
      expect(box.width).toBe(app.width);
      expect(box.y).toBeGreaterThan(app.y);
      expect(box.y + box.height).toBeCloseTo(app.y + app.height, 1);
      await expect(panel).toHaveCSS("border-radius", "40px");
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

      const { panel } = await openPanel(page, "Open a tall panel");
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
      dialog.getByRole("button", { name: "Open a panel" }),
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
