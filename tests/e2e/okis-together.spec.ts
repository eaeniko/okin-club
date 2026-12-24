import { expect, test, type Locator, type Page } from "@playwright/test";
import { chooseMode } from "./effects-panel";
import { waitFrames } from "./wait-frames";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APP_COUNT = 5;
const BODIES = ".rain-body";
const FALLING_OKIS = `${BODIES}[data-stands-up]`;
const STANDING_OKIS = ".rain-row svg";
const RAIN_AGAIN = "Make it rain again";
const PHONE = { width: 390, height: 780 };
// Longer than the fall itself, which takes about two seconds.
const SETTLED = { timeout: 25_000 };
// A round thing pressed by the ones above it goes a little into the ground.
const DEEPEST = -5;

const goToTheEnd = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
// How far each thing is above the line of the footer. Negative would be over the footer.
const readHeights = (page: Page, bodies = FALLING_OKIS) =>
  page.locator(bodies).evaluateAll((all) => {
    const ground = document
      .querySelector("footer")
      ?.getBoundingClientRect().top;
    return all.map((body) => {
      // From the center: the box of a thing that turned is larger than the thing.
      const { top, bottom } = body.getBoundingClientRect();
      const radius = parseFloat(getComputedStyle(body).width) / 2;
      return Number(ground) - (top + bottom) / 2 - radius;
    });
  });
async function waitForThePile(page: Page) {
  await expect(async () => {
    const heights = await readHeights(page, BODIES);
    expect(heights.length).toBeGreaterThan(APP_COUNT);
    for (const height of heights) {
      expect(height).toBeGreaterThan(DEEPEST);
      expect(height).toBeLessThan(260);
    }
  }).toPass(SETTLED);
}

test("spec 010, AC-14: the five Okis are together on one band, after the five apps", async ({
  page,
}) => {
  await page.goto("/");
  const together = page.getByRole("region", {
    name: "Just one, or all of them together",
  });

  await expect(together.locator(".together-oki svg")).toHaveCount(APP_COUNT);
  await expect(together.locator(".together-band")).toHaveCount(1);
  await expect(
    together.getByRole("button", { name: "Call the Okis" }),
  ).toBeVisible();
  const readTop = (selector: string) =>
    page.evaluate(
      (wanted) =>
        Number(document.querySelector(wanted)?.getBoundingClientRect().top),
      selector,
    );
  expect(await readTop(".together")).toBeGreaterThan(
    await readTop("#creators"),
  );
});

for (const screen of [
  { width: 1920, height: 1080 },
  { width: 1280, height: 800 },
  PHONE,
])
  test(`spec 010, AC-15: at ${String(screen.width)} px the two bands are never on the same screen`, async ({
    page,
  }) => {
    await page.setViewportSize(screen);
    await page.goto("/");

    const distance = await page.evaluate(() => {
      const read = (selector: string) =>
        document.querySelector(selector)?.getBoundingClientRect();
      const band = read(".together-band");
      const strip = read(".scroll-strip");
      return Number(strip?.top) - Number(band?.bottom);
    });

    expect(distance).toBeGreaterThan(screen.height);
  });

test("spec 010, AC-15: the second band is between the ideas and the roadmap", async ({
  page,
}) => {
  await page.goto("/");
  const readTop = (locator: Locator) =>
    locator.evaluate((element) => element.getBoundingClientRect().top);

  const [ideas, strip, roadmap] = await Promise.all([
    readTop(page.locator("#ideas-title")),
    readTop(page.locator(".scroll-strip")),
    readTop(page.locator("#roadmap-title")),
  ]);

  expect(strip).toBeGreaterThan(ideas);
  expect(roadmap).toBeGreaterThan(strip);
});

test("spec 010, AC-16: the code of the rain only comes near the end of the page", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(BODIES)).toHaveCount(0);

  await goToTheEnd(page);

  await expect(page.locator(FALLING_OKIS)).toHaveCount(APP_COUNT);
});

for (const screen of [{ width: 1280, height: 800 }, PHONE])
  test(
    `spec 010, AC-16: at ${String(screen.width)} px everything falls and piles up on the footer`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(screen);
      await page.goto("/");
      await goToTheEnd(page);

      await waitForThePile(page);

      const places = await page.locator(BODIES).evaluateAll((bodies) =>
        bodies.map((body) => {
          const { left, right } = body.getBoundingClientRect();
          return (left + right) / 2;
        }),
      );
      for (const place of places) {
        expect(place).toBeGreaterThan(0);
        expect(place).toBeLessThan(screen.width);
      }
      // The pit cuts what goes out of it: nothing covers the footer.
      await expect(page.locator(BODIES).first().locator("..")).toHaveCSS(
        "overflow-y",
        "clip",
      );
    },
  );

test("spec 010, AC-16: the button makes it rain again", async ({ page }) => {
  await page.goto("/");
  await goToTheEnd(page);
  await waitForThePile(page);

  await page.getByRole("button", { name: RAIN_AGAIN }).click();

  const highest = Math.max(...(await readHeights(page, BODIES)));
  expect(highest).toBeGreaterThan(300);
  await waitForThePile(page);
});

// The one nothing lies on: under the pile an Oki can hardly move.
async function findHighestOki(page: Page) {
  const tops = await page
    .locator(FALLING_OKIS)
    .evaluateAll((all) => all.map((oki) => oki.getBoundingClientRect().top));
  return page.locator(FALLING_OKIS).nth(tops.indexOf(Math.min(...tops)));
}

async function readCenter(oki: Locator) {
  const box = await oki.boundingBox();
  if (!box) throw new Error("No Oki in the pile");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

// How high it goes right after the touch: the hop an Oki makes by itself comes every few seconds, and not now.
async function readRise(
  page: Page,
  touch: (left: number, top: number) => Promise<void>,
) {
  const oki = await findHighestOki(page);
  const before = await readCenter(oki);
  await touch(before.x, before.y);
  let rise = 0;
  for (let look = 0; look < 12; look += 1) {
    rise = Math.max(rise, before.y - (await readCenter(oki)).y);
    await waitFrames(page, 1);
  }
  return rise;
}

test("spec 010, AC-16: the mouse holds an Oki and throws it", async ({
  page,
}) => {
  await page.goto("/");
  await goToTheEnd(page);
  await waitForThePile(page);
  const oki = await findHighestOki(page);

  const before = await readCenter(oki);
  await page.mouse.move(before.x, before.y);
  await page.mouse.down();
  await page.mouse.move(before.x, before.y - 160, { steps: 8 });
  await expect
    .poll(async () => (await readCenter(oki)).y)
    .toBeLessThan(before.y - 80);
  await page.mouse.up();
  await waitForThePile(page);
});

test("spec 010, AC-16: a click makes an Oki hop, and the right button does not hold it", async ({
  page,
}) => {
  await page.goto("/");
  await goToTheEnd(page);
  await waitForThePile(page);

  await expect
    .poll(() => readRise(page, (left, top) => page.mouse.click(left, top)))
    .toBeGreaterThan(40);

  await waitForThePile(page);
  const oki = await findHighestOki(page);
  const before = await readCenter(oki);
  await page.mouse.move(before.x, before.y);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(before.x, before.y - 200, { steps: 4 });
  await waitFrames(page, 30);
  expect(before.y - (await readCenter(oki)).y).toBeLessThan(150);
  await page.mouse.up({ button: "right" });
});

test("spec 010, AC-16: the mouse pushes what it passes over, without pressing", async ({
  page,
}) => {
  await page.goto("/");
  await goToTheEnd(page);
  await waitForThePile(page);
  const readPlaces = () =>
    page
      .locator(BODIES)
      .evaluateAll((bodies) =>
        bodies.map((body) => body.getBoundingClientRect().x),
      );
  const pit = await page.locator(BODIES).first().locator("..").boundingBox();
  if (!pit) throw new Error("No pit");
  const before = await readPlaces();

  const height = pit.y + pit.height - 60;
  await page.mouse.move(pit.x + 40, height);
  await page.mouse.move(pit.x + pit.width - 40, height, { steps: 25 });

  const after = await readPlaces();
  const moved = after.filter(
    (place, order) => Math.abs(place - (before[order] ?? place)) > 15,
  );
  expect(moved.length).toBeGreaterThan(3);
});

test("spec 010, AC-16: turning the phone gives everything its new size, and it stays on the footer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 740, height: 390 });
  await page.goto("/");
  await goToTheEnd(page);
  await waitForThePile(page);

  await page.setViewportSize({ width: 1280, height: 800 });
  await goToTheEnd(page);

  await waitForThePile(page);
});

test("spec 010, AC-16: a first try without a connection is not the last", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  let isOffline = true;
  await page.route("**/*.js*", (route) =>
    isOffline ? route.abort() : route.continue(),
  );
  await goToTheEnd(page);
  const again = page.getByRole("button", { name: RAIN_AGAIN });
  await expect(again).toBeInViewport();
  await expect(page.locator(STANDING_OKIS)).toHaveCount(APP_COUNT);
  await expect(page.locator(BODIES)).toHaveCount(0);

  isOffline = false;
  await again.click();

  await expect(page.locator(FALLING_OKIS)).toHaveCount(APP_COUNT);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: PHONE });

  test("spec 010, AC-16: a finger makes an Oki hop, and still scrolls the page", async ({
    page,
  }) => {
    await page.goto("/");
    await goToTheEnd(page);
    await waitForThePile(page);
    const okis = page.locator(FALLING_OKIS);
    await expect(okis.first().locator("..")).toHaveCSS(
      "touch-action",
      "manipulation",
    );

    await expect
      .poll(() =>
        readRise(page, (left, top) => page.touchscreen.tap(left, top)),
      )
      .toBeGreaterThan(40);
  });
});

for (const mode of ["Simple", "Paused"])
  test(
    `spec 010, AC-14, AC-16: in ${mode} the Okis just stand, on the band and at the end`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      await chooseMode(page, mode);
      await expect(page.locator(".together-run")).toHaveCSS(
        "animation-name",
        "none",
      );
      await expect(page.locator(".together-hop").first()).toHaveCSS(
        "animation-name",
        "none",
      );

      await goToTheEnd(page);

      await expect(page.locator(BODIES)).toHaveCount(0);
      await expect(page.locator(STANDING_OKIS)).toHaveCount(APP_COUNT);
      await expect(page.locator(STANDING_OKIS).first()).toBeInViewport();
      await expect(page.getByText(RAIN_AGAIN)).toBeHidden();
    },
  );

for (const mode of ["Simple", "Paused"])
  test(`spec 010, AC-16: going to ${mode} stops the rain, and coming back brings it again`, async ({
    page,
  }) => {
    await page.goto("/");
    await goToTheEnd(page);
    await expect(page.locator(FALLING_OKIS)).toHaveCount(APP_COUNT);

    await chooseMode(page, mode);
    await expect(page.locator(BODIES)).toHaveCount(0);

    await chooseMode(page, "Anime");
    await expect(page.locator(FALLING_OKIS)).toHaveCount(APP_COUNT);
  });

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("spec 010, AC-16: the five Okis stand on the footer, with no button that would do nothing", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator(STANDING_OKIS)).toHaveCount(APP_COUNT);
    await expect(page.getByText(RAIN_AGAIN)).toBeHidden();
  });
});
