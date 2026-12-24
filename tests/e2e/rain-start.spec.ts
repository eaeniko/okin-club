import { expect, test, type Page } from "@playwright/test";
import { chooseMode } from "./effects-panel";
import {
  countFallen,
  expectToStand,
  goToTheEnd,
  OKI_COUNT,
  OKIS,
  RAIN_AGAIN,
  readRain,
  SETTLED,
  showPart,
  THING_COUNT,
  THINGS,
} from "./rain-floor";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const PHONE = { width: 390, height: 780 };
const PHONE_ON_ITS_SIDE = { width: 780, height: 390 };
// The place of the rain is in sight, its floor is not.
const HALFWAY = 0.6;
// Its floor is in sight, even where the footer below it is taller than the screen.
const WHOLE = 1.1;
const LOOK_EVERY_MS = 100;
const FRAME_MS = 20;
const STILL_MS = 250;
const FALL_MS = 10_000;
// An Oki that hops goes up more than this. Left alone, it moves up to 4.
const HOP_PX = 10;
const HOP_GAP_MS = 90;
// From one drawing to the next. A hop takes 17, and what falls on an Oki a little more.
const JUMP_PX = 30;

// The browser tells the page what is on the screen with the next picture, whatever the clock of the test says.
const waitForSight = (page: Page) =>
  page
    .locator(OKIS)
    .first()
    .evaluate(
      (oki) =>
        new Promise<void>((resolve) => {
          const watcher = new IntersectionObserver(() => {
            watcher.disconnect();
            resolve();
          });
          watcher.observe(oki);
        }),
    );

// Always the same rain: a test that fails has to fail again.
const loadDice = (page: Page) =>
  page.addInitScript(() => {
    let last = 7;
    Math.random = () => {
      last = (last * 16_807) % 2_147_483_647;
      return last / 2_147_483_647;
    };
  });

// From here on time only goes on when the test says so: a slow machine changes nothing.
async function stopTimeAt(page: Page, part: number) {
  await loadDice(page);
  await page.clock.install();
  await page.goto("/");
  await showPart(page, part);
  await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

// Looks many times: a rain that starts and ends between two looks would not be seen.
async function expectToWait(page: Page, forMs: number) {
  for (let time = 0; time < forMs; time += LOOK_EVERY_MS) {
    await page.clock.runFor(LOOK_EVERY_MS);
    const rain = await readRain(page);
    expect(rain.things).toHaveLength(THING_COUNT);
    expect(countFallen(rain)).toBe(0);
    expectToStand(rain);
  }
}

async function expectToRain(page: Page) {
  await page.clock.runFor(FALL_MS);
  expect(countFallen(await readRain(page))).toBe(THING_COUNT);
}

// Keeps the five elements, and says later if the ones of the page are still these, in the same order.
async function keepOkis(page: Page) {
  const kept = await page.evaluateHandle(
    (selector) => [...document.querySelectorAll(selector)],
    OKIS,
  );
  return () =>
    kept.evaluate((okis, selector) => {
      const now = [...document.querySelectorAll(selector)];
      return (
        now.length === okis.length &&
        now.every((oki, place) => oki === okis[place])
      );
    }, OKIS);
}

const measureShifts = (
  { okis }: Awaited<ReturnType<typeof readRain>>,
  { okis: before }: Awaited<ReturnType<typeof readRain>>,
) =>
  okis.map(({ x, y }, place) => {
    const from = before[place];
    return from ? Math.hypot(x - from.x, y - from.y) : Infinity;
  });

test(
  "spec 011, AC-13: halfway the Okis wait and nothing falls, and at the end of the page it rains",
  EVERY_BROWSER,
  async ({ page }) => {
    await stopTimeAt(page, HALFWAY);

    await expectToWait(page, 1500);

    await goToTheEnd(page);
    await waitForSight(page);
    await expectToRain(page);
  },
);

test(
  "spec 011, AC-13: while the page scrolls nothing falls, and a quarter of a second after the last scroll it rains",
  EVERY_BROWSER,
  async ({ page }) => {
    await stopTimeAt(page, HALFWAY);
    await goToTheEnd(page);
    await waitForSight(page);

    for (let scroll = 0; scroll < 10; scroll += 1) {
      await page.evaluate(
        (distance) =>
          new Promise((resolve) => {
            window.addEventListener("scroll", resolve, { once: true });
            window.scrollBy(0, distance);
          }),
        scroll % 2 === 0 ? -2 : 2,
      );
      await expectToWait(page, LOOK_EVERY_MS);
    }

    // The last scroll was one look ago.
    await expectToWait(page, LOOK_EVERY_MS);
    await page.clock.runFor(STILL_MS - LOOK_EVERY_MS);
    expect(countFallen(await readRain(page))).toBeGreaterThan(0);
  },
);

for (const screen of [
  { width: 320, height: 640 },
  PHONE,
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
])
  test(
    `spec 011, AC-14: at ${String(screen.width)} px the five that waited are the five that hop, and none jumps`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(screen);
      await stopTimeAt(page, HALFWAY);
      const areTheSame = await keepOkis(page);
      await goToTheEnd(page);
      await waitForSight(page);
      const waiting = await readRain(page);
      expectToStand(waiting);

      await page.clock.runFor(STILL_MS);
      const rises = waiting.okis.map(() => 0);
      const startsMs: number[] = [];
      let before = waiting;
      for (let time = 0; time < 1500; time += FRAME_MS) {
        await page.clock.runFor(FRAME_MS);
        const rain = await readRain(page);
        if (time < 100)
          expect(Math.max(...measureShifts(rain, waiting))).toBeLessThan(20);
        expect(Math.max(...measureShifts(rain, before))).toBeLessThan(JUMP_PX);
        for (const [place, shift] of measureShifts(rain, waiting).entries())
          if (shift > 1) startsMs[place] ??= time;
        for (const [place, { y }] of rain.okis.entries())
          rises[place] = Math.max(
            rises[place] ?? 0,
            (waiting.okis[place]?.y ?? 0) - y,
          );
        before = rain;
      }

      expect(countFallen(before)).toBeGreaterThan(0);
      expect(Math.min(...rises)).toBeGreaterThan(HOP_PX);
      expect(startsMs).toHaveLength(OKI_COUNT);
      for (const [place, startMs] of startsMs.slice(1).entries())
        expect(
          Math.abs(startMs - (startsMs[place] ?? 0) - HOP_GAP_MS),
        ).toBeLessThanOrEqual(2 * FRAME_MS);
      expect(await areTheSame()).toBe(true);
    },
  );

test("spec 011, AC-15: the button does not wait for the floor, and the floor does not make it rain a second time", async ({
  page,
}) => {
  await stopTimeAt(page, HALFWAY);

  await page.getByRole("button", { name: RAIN_AGAIN }).click();
  await page.clock.runFor(LOOK_EVERY_MS);
  expect(countFallen(await readRain(page))).toBeGreaterThan(0);

  await page.clock.runFor(FALL_MS);
  await goToTheEnd(page);
  await waitForSight(page);
  for (let time = 0; time < 1000; time += LOOK_EVERY_MS) {
    await page.clock.runFor(LOOK_EVERY_MS);
    expect(countFallen(await readRain(page))).toBe(THING_COUNT);
  }
});

test("spec 011, AC-15: pressed again, the things fall again and the five Okis stay", async ({
  page,
}) => {
  await stopTimeAt(page, HALFWAY);
  const areTheSame = await keepOkis(page);
  const again = page.getByRole("button", { name: RAIN_AGAIN });
  await again.click();
  await page.clock.runFor(FALL_MS);
  const pile = await readRain(page);
  expect(countFallen(pile)).toBe(THING_COUNT);

  await again.click();
  await page.clock.runFor(LOOK_EVERY_MS);

  const rain = await readRain(page);
  expect(THING_COUNT - countFallen(rain)).toBeGreaterThan(2 * OKI_COUNT);
  expect(Math.max(...measureShifts(rain, pile))).toBeLessThan(JUMP_PX);
  expect(await areTheSame()).toBe(true);
  await page.clock.runFor(FALL_MS);
  expect(countFallen(await readRain(page))).toBe(THING_COUNT);
});

// The second one is lower than the place of the rain, as with a large zoom.
for (const screen of [
  { width: 844, height: 390 },
  { width: 640, height: 300 },
])
  test(`spec 011, AC-13: on a screen of ${String(screen.width)} x ${String(screen.height)} the floor is enough`, async ({
    page,
  }) => {
    await page.setViewportSize(screen);
    await stopTimeAt(page, HALFWAY);
    await expectToWait(page, 500);

    await showPart(page, WHOLE);
    await waitForSight(page);

    await expectToRain(page);
  });

test("spec 011, AC-14: a phone that turns while the Okis wait, or in the middle of the rain, leaves them on the floor", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await stopTimeAt(page, HALFWAY);
  await page.setViewportSize(PHONE_ON_ITS_SIDE);
  await showPart(page, HALFWAY);
  await waitForSight(page);
  await expectToWait(page, 500);

  await goToTheEnd(page);
  await waitForSight(page);
  // Some of the Okis are in the air, and some things still above.
  await page.clock.runFor(STILL_MS + 700);
  for (const screen of [PHONE, PHONE_ON_ITS_SIDE]) {
    await page.setViewportSize(screen);
    await goToTheEnd(page);
    await waitForSight(page);
    for (let time = 0; time < 1000; time += LOOK_EVERY_MS) {
      const { width, height, okis } = await readRain(page);
      expect(width).toBe(screen.width);
      for (const { x, y, radius } of okis) {
        // The ones above press them a little into the floor and the sides.
        expect(x).toBeGreaterThan(radius - 5);
        expect(x).toBeLessThan(width - radius + 5);
        expect(y).toBeLessThan(height - radius + 5);
      }
      await page.clock.runFor(LOOK_EVERY_MS);
    }
    // One that hops on top of the others goes past the top for a moment, and comes back.
    await expect
      .poll(async () => {
        await page.clock.runFor(LOOK_EVERY_MS);
        const { okis } = await readRain(page);
        return okis.every((oki) => oki.y > 0);
      })
      .toBe(true);
  }
});

test("spec 011, AC-15, AC-16: without the file of the rain five Okis stand, and with it back the button makes it rain at once", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  let isOffline = true;
  let refused = 0;
  await page.route("**/*.js*", (route) => {
    if (!isOffline) return route.continue();
    refused += 1;
    return route.abort();
  });
  await showPart(page, HALFWAY);
  await expect.poll(() => refused).toBeGreaterThan(0);
  expectToStand(await readRain(page));
  await expect(page.locator(THINGS)).toHaveCount(0);

  isOffline = false;
  await page.getByRole("button", { name: RAIN_AGAIN }).click();

  // Its floor is not on the screen: only the button can have started it.
  await expect
    .poll(async () => countFallen(await readRain(page)), SETTLED)
    .toBe(THING_COUNT);
});

for (const mode of ["Simple", "Paused"])
  test(
    `spec 011, AC-16: going to ${mode} puts the Okis back in their places at once, and coming back waits again`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      const areTheSame = await keepOkis(page);
      await goToTheEnd(page);
      await page.getByRole("button", { name: RAIN_AGAIN }).click();
      await expect
        .poll(async () => countFallen(await readRain(page)), SETTLED)
        .toBe(THING_COUNT);

      await chooseMode(page, mode);
      await expect(page.locator(THINGS)).toHaveCount(0);
      expectToStand(await readRain(page));
      await showPart(page, HALFWAY);

      await page.clock.install();
      await chooseMode(page, "Anime");
      await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      await expectToWait(page, 500);
      await goToTheEnd(page);
      await waitForSight(page);
      await expectToRain(page);
      expect(await areTheSame()).toBe(true);
    },
  );

test("spec 011, AC-13, AC-16: a change of mode in the quarter of a second of the wait ends it, and coming back waits all of it", async ({
  page,
}) => {
  await stopTimeAt(page, HALFWAY);
  await goToTheEnd(page);
  await waitForSight(page);
  await expectToWait(page, LOOK_EVERY_MS);

  await chooseMode(page, "Paused");
  await expect(page.locator(THINGS)).toHaveCount(0);
  for (let time = 0; time < 500; time += LOOK_EVERY_MS) {
    await page.clock.runFor(LOOK_EVERY_MS);
    expectToStand(await readRain(page));
  }

  await chooseMode(page, "Anime");
  await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);
  await waitForSight(page);
  await expectToWait(page, 2 * LOOK_EVERY_MS);
  await expectToRain(page);
});

// What the five draw, from the left side of the pit. The browser leaves the thickness of a line out of its box.
const readDrawnSides = (page: Page) =>
  page.locator(OKIS).evaluateAll((okis) =>
    okis.map((oki) => {
      const pitLeft = oki.parentElement?.getBoundingClientRect().left ?? 0;
      const shapes = [
        ...oki.querySelectorAll<SVGGeometryElement>(
          "path, rect, circle, ellipse, line, polyline, polygon",
        ),
      ];
      const sides = shapes.map((shape) => {
        const { left, right } = shape.getBoundingClientRect();
        const { stroke, strokeWidth } = getComputedStyle(shape);
        const line =
          stroke === "none"
            ? 0
            : (parseFloat(strokeWidth) * (shape.getScreenCTM()?.a ?? 1)) / 2;
        return { left: left - line - pitLeft, right: right + line - pitLeft };
      });
      return {
        left: Math.min(...sides.map(({ left }) => left)),
        right: Math.max(...sides.map(({ right }) => right)),
      };
    }),
  );

// How many points on the outlines of an Oki, its costume included, are inside what the one next to it draws. Point by point:
// the box of the headphones has an empty corner, and the bubble of the one before is there.
const countCoveredPoints = (page: Page) =>
  page.locator(OKIS).evaluateAll((okis) => {
    const POINTS = 24;
    const drawn = okis.map((oki) => [
      ...oki.querySelectorAll<SVGGeometryElement>(
        "path, rect, circle, ellipse",
      ),
    ]);
    const isInside = (shape: SVGGeometryElement, point: DOMPoint) => {
      const { fill, stroke } = getComputedStyle(shape);
      const local = point.matrixTransform(shape.getScreenCTM()?.inverse());
      return (
        (fill !== "none" && shape.isPointInFill(local)) ||
        (stroke !== "none" && shape.isPointInStroke(local))
      );
    };
    const count = (
      outlines: SVGGeometryElement[],
      shapes: SVGGeometryElement[],
    ) =>
      outlines
        .flatMap((outline) =>
          Array.from({ length: POINTS }, (_, step) => {
            const along = (step / POINTS) * outline.getTotalLength();
            const { x, y } = outline.getPointAtLength(along);
            const screen = outline.getScreenCTM() ?? undefined;
            return new DOMPoint(x, y).matrixTransform(screen);
          }),
        )
        .filter((point) => shapes.some((shape) => isInside(shape, point)))
        .length;
    return drawn.slice(1).map((oki, before) => {
      const neighbour = drawn[before] ?? [];
      return count(oki, neighbour) + count(neighbour, oki);
    });
  });

async function expectToFit(page: Page) {
  const rain = await readRain(page);
  expectToStand(rain);
  for (const [place, { x, radius }] of rain.okis.entries()) {
    const next = rain.okis[place + 1];
    if (next) expect(next.x - next.radius).toBeGreaterThan(x + radius);
  }
  expect(await countCoveredPoints(page)).toEqual([0, 0, 0, 0]);
  for (const { left, right } of await readDrawnSides(page)) {
    expect(right).toBeGreaterThan(left);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(rain.width);
  }
}

for (const mode of ["Anime", "Simple", "Paused"])
  test(`spec 011, AC-16: waiting in ${mode}, no Oki covers another and none is cut, from 320 to 1440 px`, async ({
    page,
  }) => {
    if (mode === "Anime") await stopTimeAt(page, HALFWAY);
    else {
      await page.goto("/");
      await chooseMode(page, mode);
    }

    for (const width of [320, 360, 390, 768, 1024, 1440])
      await test.step(`${String(width)} px`, async () => {
        await page.setViewportSize({ width, height: 800 });
        await showPart(page, WHOLE);
        await waitForSight(page);
        await expectToFit(page);
        await expect(page.locator(OKIS).first()).toBeInViewport();
      });

    await expect(page.locator(THINGS)).toHaveCount(
      mode === "Anime" ? THING_COUNT : 0,
    );
  });

test("spec 011, AC-13: the Okis that wait do not answer to the mouse, and the ones of the rain do", async ({
  page,
}) => {
  await stopTimeAt(page, HALFWAY);
  // Not the ones under the buttons in the corners.
  const oki = page.locator(OKIS).nth(2);
  await expect(oki).toHaveCSS("cursor", "auto");
  await oki.scrollIntoViewIfNeeded();
  const { okis } = await readRain(page);
  expect(okis[2]?.transform).toBe("none");
  const box = await oki.boundingBox();
  if (!box) throw new Error("No Oki");
  await page.mouse.click(box.x + box.width / 2, box.y + 5, { delay: 10 });
  await page.mouse.move(box.x + 5, box.y + 5, { steps: 5 });
  await expectToWait(page, LOOK_EVERY_MS);

  await goToTheEnd(page);
  await waitForSight(page);
  await page.clock.runFor(STILL_MS + LOOK_EVERY_MS);
  await expect(oki).toHaveCSS("cursor", "grab");
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("spec 011, AC-16: five Okis stand on the floor", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator(OKIS)).toHaveCount(OKI_COUNT);
    for (const oki of await page.locator(OKIS).all()) {
      const box = await oki.boundingBox();
      const footer = await page.locator("footer").boundingBox();
      expect(box?.height).toBeGreaterThan(0);
      expect(
        Math.abs(Number(footer?.y) - Number(box?.y) - Number(box?.height)),
      ).toBeLessThan(2);
    }
  });
});
