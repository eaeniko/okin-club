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

// #1d1928 and #8d85b3 (opening.css), as the browser writes them.
const OPENING_PRODUCT = "rgb(29, 25, 40)";
const OPENING_LINE = "rgb(141, 133, 179)";

// The box of what a <use> paints: without its drawing it is empty.
const readPaintedSizes = (drawings: Locator) =>
  drawings.evaluateAll((all) =>
    all.map((drawing) => {
      const { width, height } = drawing.getBoundingClientRect();
      return Math.min(width, height);
    }),
  );
const readDrawings = (drawings: Locator) =>
  drawings.evaluateAll((all) =>
    all.map((drawing) => ({
      address: String(drawing.getAttribute("href")),
      app: drawing.closest<HTMLElement>("[data-app]")?.dataset.app,
    })),
  );

// The ten, each one painted and in the color of its own app.
async function expectTheTen(drawings: Locator) {
  await expect(drawings).toHaveCount(TEN_IDS.length);
  const shown = await readDrawings(drawings);
  expect(new Set(shown.map(({ address }) => address))).toEqual(
    new Set(TEN_IDS.map((id) => `#${id}`)),
  );
  for (const { address, app } of shown)
    expect(address).toContain(`#drawing-${String(app)}-`);
  await expect
    .poll(async () => Math.min(...(await readPaintedSizes(drawings))))
    .toBeGreaterThan(0);
}

// The tones as the browser paints them, mixes worked out, and the two colors the opening makes them from.
const readTones = (page: Page, place: string) =>
  page.locator(place).evaluateAll((drawings) => {
    const resolveColor = (element: Element | null, color: string) => {
      if (!(element instanceof HTMLElement || element instanceof SVGElement))
        throw new Error(`Nothing to read ${color} from`);
      element.style.fill = color;
      const { fill } = getComputedStyle(element);
      element.style.fill = "";
      return fill;
    };
    const resolve = (element: Element | null, token: string) =>
      resolveColor(element, `var(--color-${token})`);
    return drawings.map((drawing) => {
      const around = drawing.closest("[data-app]:not(svg)");
      return {
        address: String(drawing.getAttribute("href")),
        product: resolve(drawing, "product"),
        light: resolve(drawing, "drawing-light"),
        deep: resolve(drawing, "drawing-deep"),
        ink: resolve(drawing, "drawing-ink"),
        line: resolve(drawing, "drawing-line"),
        appColor: resolve(around, "product"),
        background: resolve(around, "background"),
        lightOnTheApp: resolveColor(
          around,
          "color-mix(in srgb, var(--color-product) 60%, var(--color-background))",
        ),
      };
    });
  });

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
      await expectTheTen(page.locator(OPENING_DRAWINGS));
      await expectTheTen(page.locator(SIDE_DRAWINGS));

      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await expectTheTen(page.locator(RAIN_DRAWINGS));
      expect(await findBrokenReferences(page)).toEqual([]);
      expect(await findRepeatedIds(page)).toEqual([]);
    },
  );

test("spec 011, AC-9: on the color of the app a drawing takes tones that show there", async ({
  page,
}) => {
  await page.setViewportSize(WIDE_SCREEN);
  await page.goto("/");
  const onTheSides = await readTones(page, SIDE_DRAWINGS);
  const inTheOpening = await readTones(page, OPENING_DRAWINGS);

  expect(inTheOpening).toHaveLength(TEN_IDS.length);
  for (const tones of inTheOpening) {
    const side = onTheSides.find(({ address }) => address === tones.address);
    expect(side?.product).toBe(tones.appColor);
    expect(tones.product).toBe(OPENING_PRODUCT);
    expect(tones.line).toBe(OPENING_LINE);
    expect(tones.ink).toBe(tones.appColor);
    expect(tones.deep).toBe(tones.background);
    expect(tones.light).toBe(tones.lightOnTheApp);
    expect(tones.light).not.toBe(side?.light);
    expect(tones.light).not.toBe(tones.appColor);
  }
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
