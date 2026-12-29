import {
  expect,
  test,
  type Locator,
  type Page,
  type Route,
} from "@playwright/test";
import { demoLink } from "./app-links";
import { effectsButton, expectModeOnButton } from "./effects-panel";
import { waitForLanding, waitForPictures } from "./open-demo";
import { recordReaction } from "./protected-area";
import { waitFrames } from "./wait-frames";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const SCRIPTS = "**/_next/static/chunks/*.js";
const PHONE = { width: 390, height: 844 };
const COMPUTER = { width: 1280, height: 1000 };
const LOW_COMPUTER = { width: 1280, height: 600 };
// The app has no other name on the screen until its own header comes (task 6 of spec 015).
const APP = "LIT";
const STRIP = ".demo-strip";
const PHONE_VIEW = "See it on a phone";
const TYPED = "Call the dentist";
const PAGES = [
  {
    address: "/",
    notice: "Preview: the final version will likely change",
    longNotice:
      "This is a preview. The final version may change, and probably will.",
    description: "Demo: nothing is saved",
    close: "Close",
    view: "View",
    computer: "Computer",
    phone: PHONE_VIEW,
  },
  {
    address: "/pt",
    notice: "Prévia: a versão final deve mudar",
    longNotice:
      "Isto é uma prévia. A versão final pode mudar, e provavelmente vai.",
    description: "Demonstração: nada é salvo",
    close: "Fechar",
    view: "Visualização",
    computer: "Computador",
    phone: "Ver no celular",
  },
];

async function openLit(page: Page, address = "/") {
  await page.goto(`${address}#try-lit`);
  const dialog = page.getByRole("dialog", { name: APP });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await waitForLanding(page);
  return dialog;
}

async function readBox(place: Locator) {
  const box = await place.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return box;
}

const findFrame = (dialog: Locator) => dialog.locator(".demo-app");
const findScroller = (dialog: Locator) =>
  dialog.getByRole("group", { name: APP, exact: true });

async function seeOnPhone(dialog: Locator, name = PHONE_VIEW) {
  await dialog.getByText(name, { exact: true }).click();
  await expect(dialog.getByRole("radio", { name })).toBeChecked();
}

for (const texts of PAGES) {
  const { address, notice, longNotice, description, close } = texts;

  for (const width of [195, 320, 390, 1023])
    test(`spec 015, AC-1: on ${address} at ${String(width)} px the strip has only the notice and Close, always in view`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 640 });
      const dialog = await openLit(page, address);
      const strip = dialog.locator(STRIP);

      await expect(strip.getByText(notice, { exact: true })).toBeVisible();
      await expect(strip.getByText(longNotice)).toBeHidden();
      await expect(strip.locator("button:visible, input:visible")).toHaveCount(
        1,
      );
      await expect(dialog).toHaveAccessibleDescription(description);
      const closing = strip.getByRole("button", { name: close });
      await expect(closing).toBeFocused();
      const stripBox = await readBox(strip);
      // The paragraph: the box of a text inside it is taller than its lines.
      const noticeBox = await readBox(
        strip.getByText(notice, { exact: true }).locator(".."),
      );
      const closeBox = await readBox(closing);
      expect(noticeBox.y).toBeGreaterThanOrEqual(stripBox.y);
      expect(noticeBox.y + noticeBox.height).toBeLessThanOrEqual(
        stripBox.y + stripBox.height,
      );
      expect(noticeBox.x + noticeBox.width).toBeLessThanOrEqual(closeBox.x);
      expect(closeBox.x + closeBox.width).toBeLessThanOrEqual(width);
      expect(closeBox.y).toBeGreaterThanOrEqual(stripBox.y);
      expect(closeBox.y + closeBox.height).toBeLessThanOrEqual(
        stripBox.y + stripBox.height,
      );
      expect(Math.min(closeBox.width, closeBox.height)).toBeGreaterThanOrEqual(
        44,
      );

      const scrolled = await findScroller(dialog).evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        return element.scrollTop;
      });
      expect(scrolled).toBeGreaterThan(0);
      expect(await readBox(strip)).toEqual(stripBox);
      expect(
        await dialog.evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });

  for (const width of [1024, 1280])
    test(`spec 015, AC-1, AC-23a: on ${address} at ${String(width)} px the strip has the long notice, the switch and Close`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      const dialog = await openLit(page, address);
      const strip = dialog.locator(STRIP);

      await expect(strip.getByText(longNotice, { exact: true })).toBeVisible();
      await expect(strip.getByText(notice, { exact: true })).toBeHidden();
      const views = strip.getByRole("group", { name: texts.view });
      await expect(views.getByRole("radio")).toHaveCount(2);
      await expect(
        views.getByRole("radio", { name: texts.computer }),
      ).toBeChecked();
      await seeOnPhone(dialog, texts.phone);
      await expect(findFrame(dialog)).toHaveCSS("width", "390px");
    });
}

function readPlaces(dialog: Locator) {
  return Promise.all(
    [STRIP, `${STRIP} button`, ".demo-app"].map((selector) =>
      readBox(dialog.locator(selector)),
    ),
  );
}

for (const viewport of [PHONE, COMPUTER])
  test(
    `spec 015, AC-3: at ${String(viewport.width)} px the strip and Close are in the same place while the demo downloads and after`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/", { waitUntil: "networkidle" });
      const waiting: Route[] = [];
      await page.route(SCRIPTS, (route) => {
        waiting.push(route);
      });
      await demoLink(page, APP).click();
      const dialog = page.getByRole("dialog", { name: APP });
      await expect(dialog.getByText("Loading the demo…")).toBeVisible();
      await waitForFall(dialog);
      const before = await readPlaces(dialog);
      const buttonBefore = await readBox(effectsButton(dialog));

      await Promise.all(waiting.map((route) => route.continue()));
      await page.unroute(SCRIPTS);
      await expect(
        dialog.getByRole("heading", { level: 3 }).first(),
      ).toBeVisible();

      expect(await readPlaces(dialog)).toEqual(before);
      expect(await readBox(effectsButton(dialog))).toEqual(buttonBefore);
    },
  );

function waitForFall(dialog: Locator) {
  return dialog.evaluate((element) =>
    Promise.all(element.getAnimations().map(({ finished }) => finished)),
  );
}

test("spec 015, AC-3: with the download refused, the strip and Close are where they are after it arrives, and Close works", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/", { waitUntil: "networkidle" });
  await page.route(SCRIPTS, (route) => route.abort());
  await demoLink(page, APP).click();
  const dialog = page.getByRole("dialog", { name: APP });
  await expect(dialog.getByRole("alert")).toBeVisible();
  await waitForFall(dialog);
  const refused = await readPlaces(dialog);

  await page.unroute(SCRIPTS);
  await dialog.getByRole("button", { name: "Try again" }).click();
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();

  expect(await readPlaces(dialog)).toEqual(refused);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toHaveCount(0);
});

test(
  "spec 015, AC-23a: the phone view is 390 px wide and 844 high, centered, and what was typed is still there",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page);
    const field = dialog.getByRole("textbox");
    await field.fill(TYPED);
    const sameField = await field.elementHandle();
    const strip = await readBox(dialog.locator(STRIP));
    expect(await readBox(findFrame(dialog))).toEqual({
      x: 0,
      y: strip.height,
      width: COMPUTER.width,
      height: COMPUTER.height - strip.height,
    });

    await seeOnPhone(dialog);

    const phone = await readBox(findFrame(dialog));
    expect(phone).toMatchObject(PHONE);
    expect(phone.x).toBeCloseTo((COMPUTER.width - PHONE.width) / 2, 0);
    const above = phone.y - strip.height;
    const below = COMPUTER.height - phone.y - phone.height;
    expect(above).toBeCloseTo(below, 0);
    expect(await readBox(dialog.locator(STRIP))).toEqual(strip);
    await expect(field).toHaveValue(TYPED);
    expect(await sameField.evaluate((element) => element.isConnected)).toBe(
      true,
    );

    await dialog.getByText("Computer", { exact: true }).click();
    await expect(field).toHaveValue(TYPED);
    expect((await readBox(findFrame(dialog))).width).toBe(COMPUTER.width);
  },
);

test(
  "spec 015, AC-23a: on a screen too low, the shape gets shorter and scrolls inside",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(LOW_COMPUTER);
    const dialog = await openLit(page);
    await seeOnPhone(dialog);

    const strip = await readBox(dialog.locator(STRIP));
    const phone = await readBox(findFrame(dialog));
    expect(phone.width).toBe(PHONE.width);
    expect(phone.y).toBeGreaterThan(strip.height);
    expect(phone.y + phone.height).toBeLessThan(LOW_COMPUTER.height);
    const scroller = findScroller(dialog);
    expect(
      await scroller.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        return element.scrollTop;
      }),
    ).toBeGreaterThan(0);
    expect(await dialog.evaluate((element) => element.scrollHeight)).toBe(
      LOW_COMPUTER.height,
    );
    expect(await readBox(findFrame(dialog))).toEqual(phone);
  },
);

for (const { address, phone: phoneName } of PAGES)
  test(`spec 015, AC-23a: on ${address} every screen of LIT has in the phone view the layout of a phone`, async ({
    page,
  }) => {
    const readScreens = async (dialog: Locator) => {
      const screens: unknown[] = [];
      for (const tab of await dialog.getByRole("tab").all()) {
        await tab.click();
        await page.mouse.move(1, 1);
        await dialog.getByRole("tabpanel").evaluate((element) =>
          Promise.all(
            element
              .getAnimations({ subtree: true })
              .filter(
                (animation) =>
                  animation instanceof CSSAnimation &&
                  animation.animationName === "enter",
              )
              .map(({ finished }) => finished),
          ),
        );
        screens.push(
          await findScroller(dialog).evaluate((scroller) => {
            const frame = scroller.getBoundingClientRect();
            return [
              ...scroller.querySelectorAll("h3, h4, li, section, dl > *"),
            ].map((part) => {
              const { x, width } = part.getBoundingClientRect();
              return [Math.round(x - frame.x), Math.round(width)];
            });
          }),
        );
      }
      return screens;
    };
    await page.setViewportSize(PHONE);
    const onPhone = await readScreens(await openLit(page, address));
    await page.goto("about:blank");

    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page, address);
    await seeOnPhone(dialog, phoneName);

    expect(await readScreens(dialog)).toEqual(onPhone);
  });

test(
  "spec 015, AC-23a: in the phone view a reaction is drawn at its button, and the effects open inside the shape",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const pictures = waitForPictures(page, "lit");
    const dialog = await openLit(page);
    await pictures;
    await seeOnPhone(dialog);
    const task = dialog.getByRole("checkbox", { name: "Go to the gym" });
    await task.scrollIntoViewIfNeeded();

    // The drawing uses the places of the window: a canvas with another origin would draw it away from the button.
    const readCanvas = page.waitForFunction(() => {
      const canvas = document.querySelector("canvas");
      if (!canvas || canvas.width === 0) return null;
      const { x, y, width, height } = canvas.getBoundingClientRect();
      return { x, y, width, height };
    });
    const { drawings } = await recordReaction(task, {
      controlSelector: "label > span",
    });

    expect(await (await readCanvas).jsonValue()).toEqual({
      x: 0,
      y: 0,
      ...COMPUTER,
    });
    expect(drawings.length).toBeGreaterThan(0);
    expect(drawings.filter(({ onControl }) => onControl > 0)).toEqual([]);

    await findScroller(dialog).evaluate((element) => {
      element.scrollTop = 0;
    });
    await waitFrames(page, 2);
    await effectsButton(dialog).click();
    const panel = dialog.locator("[popover]");
    await expect(panel).toBeVisible();
    const frame = await readBox(findFrame(dialog));
    const modes = await readBox(panel);
    const button = await readBox(effectsButton(dialog));
    expect(modes.x).toBeGreaterThanOrEqual(frame.x);
    expect(modes.x + modes.width).toBeLessThanOrEqual(frame.x + frame.width);
    expect(modes.y).toBeGreaterThanOrEqual(button.y + button.height);
    await panel.getByText("Paused", { exact: true }).click();
    await expectModeOnButton(dialog, "Effects: Paused");
  },
);

test(
  "spec 015, AC-23a: with the keyboard, the arrows change the view and the focus shows",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    const dialog = await openLit(page);
    const phone = dialog.getByRole("radio", { name: PHONE_VIEW });

    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("radio", { name: "Computer" })).toBeFocused();
    await page.keyboard.press("ArrowRight");

    await expect(phone).toBeFocused();
    await expect(phone).toBeChecked();
    await expect(phone).toHaveCSS("outline-width", "3px");
    expect((await readBox(findFrame(dialog))).width).toBe(PHONE.width);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  },
);
