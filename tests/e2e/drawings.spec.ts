import { expect, test, type Locator, type Page } from "@playwright/test";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APPS = ["skills", "lit", "tracker", "forum", "creators"];
const TEN_IDS = APPS.flatMap((app) => [`drawing-${app}-0`, `drawing-${app}-1`]);
const SYMBOLS = 'symbol[id^="drawing-"]';
const OPENING_DRAWINGS = ".opening-thing use";
const SIDE_DRAWINGS = ".side-object use";
const RAIN_DRAWINGS = ".rain-body use";
// From here up the drawings on the sides show.
const WIDE_SCREEN = { width: 1440, height: 900 };

// The box of what a <use> paints: without its drawing it is empty.
const readPaintedSizes = (drawings: Locator) =>
  drawings.evaluateAll((all) =>
    all.map((drawing) => {
      const { width, height } = drawing.getBoundingClientRect();
      return Math.min(width, height);
    }),
  );

async function expectPainted(drawings: Locator, count: number) {
  await expect(drawings).toHaveCount(count);
  await expect
    .poll(async () => Math.min(...(await readPaintedSizes(drawings))))
    .toBeGreaterThan(0);
}

const findBrokenReferences = (page: Page) =>
  page.evaluate((symbols) => {
    const known = [...document.querySelectorAll(symbols)].map(({ id }) => id);
    return [...document.querySelectorAll("use")]
      .map((drawing) => String(drawing.getAttribute("href")))
      .filter((address) => !known.includes(address.replace("#", "")));
  }, SYMBOLS);

const findRepeatedIds = (page: Page) =>
  page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  });

for (const address of ["/", "/pt"])
  test(
    `spec 011, AC-9: ${address} has each drawing once, and paints it in the opening, on the sides and in the rain`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(WIDE_SCREEN);
      await page.goto(address);

      expect(
        await page
          .locator(SYMBOLS)
          .evaluateAll((symbols) => symbols.map(({ id }) => id)),
      ).toEqual(TEN_IDS);
      await expectPainted(page.locator(OPENING_DRAWINGS), TEN_IDS.length);
      await expectPainted(page.locator(SIDE_DRAWINGS), TEN_IDS.length);

      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await expectPainted(page.locator(RAIN_DRAWINGS), TEN_IDS.length);
      expect(await findBrokenReferences(page)).toEqual([]);
      expect(await findRepeatedIds(page)).toEqual([]);
    },
  );

test("spec 011, AC-9: on the color of the app a drawing takes the dark tones", async ({
  page,
}) => {
  await page.setViewportSize(WIDE_SCREEN);
  await page.goto("/");
  const readTone = (drawings: string) =>
    page
      .locator(drawings)
      .first()
      .evaluate((drawing) =>
        getComputedStyle(drawing).getPropertyValue("--color-product"),
      );

  expect(await readTone(SIDE_DRAWINGS)).toBe("#ff9a3d");
  expect(await readTone(OPENING_DRAWINGS)).toBe("#1d1928");
});

test("spec 011, AC-12: the drawings are hidden from a screen reader and take no room", async ({
  page,
}) => {
  await page.goto("/");
  const sheet = page.locator("svg", { has: page.locator(SYMBOLS) });

  await expect(sheet).toHaveCount(1);
  await expect(sheet).toHaveAttribute("aria-hidden", "true");
  expect(
    await sheet.evaluate((element) => {
      const { display, position } = getComputedStyle(element);
      const { width, height } = element.getBoundingClientRect();
      return { display, position, width, height };
    }),
  ).toEqual({ display: "block", position: "absolute", width: 0, height: 0 });
  expect(
    await page
      .locator("use")
      .evaluateAll(
        (drawings) =>
          drawings.filter((drawing) => !drawing.closest('[aria-hidden="true"]'))
            .length,
      ),
  ).toBe(0);
});
