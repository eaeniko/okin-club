import { expect, test, type Page } from "@playwright/test";
import { chooseMode } from "./effects-panel";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APP_COUNT = 5;
const BODIES = ".rain-body";
const FALLING_OKIS = `${BODIES}[data-stands-up]`;
const STANDING_OKIS = ".rain-row svg";
const RAIN_AGAIN = "Make it rain again";
const PHONE = { width: 390, height: 780 };
// Longer than the fall itself, which takes about two seconds.
const SETTLED = { timeout: 15_000 };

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
    return all.map(
      (body) =>
        Number(ground) -
        (body.getBoundingClientRect().top +
          body.getBoundingClientRect().height),
    );
  });
async function waitForThePile(page: Page) {
  await expect(async () => {
    const heights = await readHeights(page, BODIES);
    expect(heights.length).toBeGreaterThan(APP_COUNT);
    for (const height of heights) expect(height).toBeLessThan(260);
  }).toPass(SETTLED);
}

test("spec 010, AC-14: the five Okis are together on one band, after the five apps", async ({
  page,
}) => {
  await page.goto("/");
  const together = page.getByRole("region", {
    name: "Just one, or all of them together",
  });

  await expect(together.locator(".stage-oki svg")).toHaveCount(APP_COUNT);
  await expect(together.locator(".stage-band")).toHaveCount(1);
  await expect(
    together.getByRole("button", { name: "Call the Okis" }),
  ).toBeVisible();
  const readTop = (selector: string) =>
    page.evaluate(
      (wanted) =>
        Number(document.querySelector(wanted)?.getBoundingClientRect().top),
      selector,
    );
  expect(await readTop(".stage")).toBeGreaterThan(await readTop("#creators"));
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
      const stage = read(".stage-band");
      const strip = read(".scroll-strip");
      return Number(strip?.top) - Number(stage?.bottom);
    });

    expect(distance).toBeGreaterThan(screen.height);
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

test("spec 010, AC-16: the mouse throws an Oki, and a click makes it hop", async ({
  page,
}) => {
  await page.goto("/");
  await goToTheEnd(page);
  await waitForThePile(page);
  const oki = page.locator(FALLING_OKIS).first();
  const readPlace = async () => {
    const box = await oki.boundingBox();
    if (!box) throw new Error("No Oki in the pile");
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };

  const before = await readPlace();
  await page.mouse.move(before.x, before.y);
  await page.mouse.down();
  await page.mouse.move(before.x, before.y - 220, { steps: 8 });
  await expect
    .poll(async () => (await readPlace()).y)
    .toBeLessThan(before.y - 100);
  await page.mouse.up();
  await waitForThePile(page);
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
    await expect(okis.first().locator("..")).toHaveCSS("touch-action", "pan-y");

    // Under the pile an Oki cannot hop much: the highest one is free.
    const readTops = () =>
      okis.evaluateAll((all) =>
        all.map((oki) => oki.getBoundingClientRect().top),
      );
    const readRise = async () => {
      const tops = await readTops();
      const order = tops.indexOf(Math.min(...tops));
      const box = await okis.nth(order).boundingBox();
      if (!box) throw new Error("No Oki in the pile");
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      let rise = 0;
      for (let look = 0; look < 12; look += 1) {
        const top = (await readTops())[order] ?? Number.NaN;
        rise = Math.max(rise, box.y - top);
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }
      return rise;
    };
    await expect.poll(readRise).toBeGreaterThan(40);
  });
});

for (const mode of ["Simple", "Paused"])
  test(
    `spec 010, AC-14, AC-16: in ${mode} the Okis just stand, on the band and at the end`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      await chooseMode(page, mode);
      await expect(page.locator(".stage-run")).toHaveCSS(
        "animation-name",
        "none",
      );
      await expect(page.locator(".stage-hop").first()).toHaveCSS(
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

test("spec 010, AC-16: leaving Anime stops the rain, and coming back brings it again", async ({
  page,
}) => {
  await page.goto("/");
  await goToTheEnd(page);
  await expect(page.locator(FALLING_OKIS)).toHaveCount(APP_COUNT);

  await chooseMode(page, "Paused");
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
