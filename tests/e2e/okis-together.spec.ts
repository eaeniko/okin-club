import { expect, test, type Locator, type Page } from "@playwright/test";
import { chooseMode } from "./effects-panel";
import {
  goToTheEnd,
  OKIS,
  RAIN_AGAIN,
  THING_COUNT,
  THINGS,
} from "./rain-floor";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APP_COUNT = 5;
const BODIES = ".rain-body";
const PHONE = { width: 390, height: 780 };
// Longer than the fall itself, which takes about two seconds.
const SETTLED = { timeout: 25_000 };
// A round thing pressed by the ones above it goes a little into the ground.
const DEEPEST = -5;
// The pit is about 380 px high, and the pile at rest goes up to 260.
const PILE_TOP = 300;
// A touch makes an Oki go up from 27 to 147 px. Left alone, it moves up to 4.
const RISE_PX = 15;
// How far below the center of an Oki the tests touch it.
const LOWEST_TOUCH_PX = 16;

// How far each thing is above the line of the footer. Negative would be over the footer.
const readHeights = (page: Page, bodies = OKIS) =>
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
      expect(height).toBeLessThan(PILE_TOP);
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
  await expect(page.locator(THINGS)).toHaveCount(0);

  await goToTheEnd(page);

  await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);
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

  await expect
    .poll(
      async () => {
        const heights = await readHeights(page, BODIES);
        return heights.filter((height) => height > PILE_TOP).length;
      },
      { intervals: [20] },
    )
    // Not one or two, which would only be hopping.
    .toBeGreaterThan(2 * APP_COUNT);
  await waitForThePile(page);
});

async function readCenter(oki: Locator) {
  const box = await oki.boundingBox();
  if (!box) throw new Error("No Oki in the pile");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
const distanceTo = async (oki: Locator, place: { x: number; y: number }) => {
  const center = await readCenter(oki);
  return Math.hypot(center.x - place.x, center.y - place.y);
};

// Time only goes on when the test says so: neither a slow machine nor an Oki that hops by itself changes what a touch did.
async function stopTimeAtTheEnd(page: Page) {
  await page.clock.install();
  await page.goto("/");
  await goToTheEnd(page);
  await waitForThePile(page);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5000));
  await page.clock.runFor(10_000);
}

// One with nothing above it, as under the pile an Oki can hardly move, and that no button in the corners covers.
async function findFreeOki(page: Page) {
  const okis = page.locator(OKIS);
  const findPlace = () =>
    okis.evaluateAll(
      (all, { everything, lowest }) => {
        const read = (element: Element) => {
          const { left, top, width, height } = element.getBoundingClientRect();
          return { x: left + width / 2, y: top + height / 2, width };
        };
        const others = [...document.querySelectorAll(everything)];
        return all.findIndex((oki) => {
          const { x, y, width } = read(oki);
          const isUnder = others.some((other) => {
            const above = read(other);
            // They are round: one that only leans on its side is out of the way.
            const reach = 0.35 * (width + above.width);
            return (
              other !== oki && above.y < y && Math.abs(above.x - x) < reach
            );
          });
          const isUncovered = [y, y + lowest].every((height) =>
            oki.contains(document.elementFromPoint(x, height)),
          );
          return !isUnder && isUncovered;
        });
      },
      { everything: BODIES, lowest: LOWEST_TOUCH_PX },
    );

  let place = await findPlace();
  // Each rain falls in its own way: with none free, another one.
  for (let rain = 0; place < 0 && rain < 30; rain += 1) {
    await page.getByRole("button", { name: RAIN_AGAIN }).click();
    await expect(page.locator(BODIES).first().locator("..")).toBeInViewport();
    await page.clock.runFor(10_000);
    place = await findPlace();
  }
  expect(place).toBeGreaterThanOrEqual(0);
  return okis.nth(place);
}

// A little at a time: what the mouse or the finger did may take a moment to reach the page.
const goOn = async (page: Page, look: () => Promise<number>) => {
  await page.clock.runFor(50);
  return look();
};

async function expectToRise(
  page: Page,
  touch: (left: number, top: number) => Promise<void>,
) {
  const oki = await findFreeOki(page);
  const before = await readCenter(oki);
  await touch(before.x, before.y);
  await expect
    .poll(() => goOn(page, async () => before.y - (await readCenter(oki)).y))
    .toBeGreaterThan(RISE_PX);
}

test("spec 010, AC-16: the mouse holds an Oki and throws it", async ({
  page,
}) => {
  await stopTimeAtTheEnd(page);
  const oki = await findFreeOki(page);
  const before = await readCenter(oki);
  const hand = { x: before.x, y: before.y - 100 };

  await page.mouse.move(before.x, before.y);
  await page.mouse.down();
  await page.mouse.move(hand.x, hand.y, { steps: 8 });
  await expect
    .poll(() => goOn(page, () => distanceTo(oki, hand)))
    .toBeLessThan(20);
  // It stays in the hand: a hop would be on the way down by now.
  await page.clock.runFor(700);
  expect(await distanceTo(oki, hand)).toBeLessThan(20);

  await page.mouse.up();
  const away = { x: hand.x + (hand.x > 640 ? -300 : 300), y: hand.y };
  await page.mouse.move(away.x, away.y);
  await expect
    .poll(() => goOn(page, async () => (await readCenter(oki)).y))
    .toBeGreaterThan(hand.y + 5);
  // Let go, it no longer follows the mouse.
  await page.clock.runFor(700);
  expect(await distanceTo(oki, away)).toBeGreaterThan(150);
});

test("spec 010, AC-16: a click makes an Oki hop", async ({ page }) => {
  await stopTimeAtTheEnd(page);

  await expectToRise(page, (left, top) => page.mouse.click(left, top));
});

test("spec 010, AC-16: an Oki that was dragged does not hop when it is let go, whatever kind of click the browser sends", async ({
  page,
}) => {
  await stopTimeAtTheEnd(page);
  const oki = await findFreeOki(page);
  const before = await readCenter(oki);

  await oki.evaluate(
    (element, { clientX, clientY }) => {
      // The one that hops by itself now and then is another one.
      const isFirst = element.matches(":first-child");
      Math.random = () => (isFirst ? 0.99 : 0);
      const press = { bubbles: true, clientX, clientY };
      const release = { ...press, clientX: clientX + 10 };
      const mouse = { pointerType: "mouse" };
      element.dispatchEvent(
        new PointerEvent("pointerdown", { ...press, ...mouse }),
      );
      element.dispatchEvent(
        new PointerEvent("pointerup", { ...release, ...mouse }),
      );
      // A plain one does not say if it was the mouse.
      element.dispatchEvent(new MouseEvent("click", release));
    },
    { clientX: before.x, clientY: before.y },
  );
  await page.clock.runFor(100);

  expect(before.y - (await readCenter(oki)).y).toBeLessThan(RISE_PX);
});

test("spec 010, AC-16: the right button does not hold an Oki", async ({
  page,
}) => {
  await stopTimeAtTheEnd(page);
  const oki = await findFreeOki(page);
  const before = await readCenter(oki);

  await page.mouse.move(before.x, before.y);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(before.x, before.y - 100, { steps: 4 });
  // Longer than an Oki in the hand takes to get there.
  for (let look = 0; look < 10; look += 1)
    await goOn(page, () => distanceTo(oki, before));

  expect(before.y - (await readCenter(oki)).y).toBeLessThan(60);
  await page.mouse.up({ button: "right" });
});

test("spec 010, AC-16: the mouse pushes what it passes over, without pressing", async ({
  page,
}) => {
  await stopTimeAtTheEnd(page);

  await expectToRise(page, async (left, top) => {
    // From below: above it there is nothing in the way.
    for (let move = 0; move < 10; move += 1)
      await page.mouse.move(left, top + LOWEST_TOUCH_PX - (move % 2));
  });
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
  await expect(page.locator(OKIS)).toHaveCount(APP_COUNT);
  await expect(page.locator(THINGS)).toHaveCount(0);

  isOffline = false;
  await again.click();

  await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: PHONE });

  test("spec 010, AC-16: a finger makes an Oki hop, and still scrolls the page", async ({
    page,
  }) => {
    await stopTimeAtTheEnd(page);
    const okis = page.locator(OKIS);
    await expect(okis.first().locator("..")).toHaveCSS(
      "touch-action",
      "manipulation",
    );

    await expectToRise(page, (left, top) => page.touchscreen.tap(left, top));
  });

  test("spec 010, AC-16: an Oki also hops when the browser moves the click of the finger a little", async ({
    page,
  }) => {
    await stopTimeAtTheEnd(page);

    // Chromium does it by itself in about one tap out of four, by some 10 px.
    await expectToRise(page, (left, top) =>
      page.evaluate(
        ({ clientX, clientY }) => {
          const touched = document.elementFromPoint(clientX, clientY);
          for (const [type, moved] of [
            ["pointerdown", 0],
            ["click", 10],
          ] as const)
            touched?.dispatchEvent(
              new PointerEvent(type, {
                bubbles: true,
                pointerType: "touch",
                clientX: clientX + moved,
                clientY,
              }),
            );
        },
        { clientX: left, clientY: top },
      ),
    );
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

      await expect(page.locator(THINGS)).toHaveCount(0);
      await expect(page.locator(OKIS)).toHaveCount(APP_COUNT);
      await expect(page.locator(OKIS).first()).toBeInViewport();
      await expect(page.getByText(RAIN_AGAIN)).toBeHidden();
    },
  );

for (const mode of ["Simple", "Paused"])
  test(`spec 010, AC-16: going to ${mode} stops the rain, and coming back brings it again`, async ({
    page,
  }) => {
    await page.goto("/");
    await goToTheEnd(page);
    await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);

    await chooseMode(page, mode);
    await expect(page.locator(THINGS)).toHaveCount(0);

    await chooseMode(page, "Anime");
    await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);
  });

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("spec 010, AC-16: the five Okis stand on the footer, with no button that would do nothing", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator(OKIS)).toHaveCount(APP_COUNT);
    await expect(page.getByText(RAIN_AGAIN)).toBeHidden();
  });
});
