import { expect, type Page } from "@playwright/test";

export const OKIS = ".rain-body[data-stands-up]";
export const THINGS = ".rain-body:not([data-stands-up])";
export const RAIN_AGAIN = "Make it rain again";
export const OKI_COUNT = 5;
// Two drawings and three dots for each app.
export const THING_COUNT = 25;

// Longer than the fall itself, which takes about two seconds: a slow machine draws few frames.
export const SETTLED = { timeout: 25_000 };
// For a test that waits for more than one in real time: the 30 s of a test would end first.
export const TWO_RAINS_MS = 60_000;
// The place of the rain is in sight, its floor is not.
export const HALFWAY = 0.6;

export const goToTheEnd = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });

// Scrolls until this part of the place of the rain is on the screen, from its top.
export const showPart = (page: Page, part: number) =>
  page
    .locator(OKIS)
    .first()
    .evaluate((oki, shown) => {
      const place = oki.parentElement?.getBoundingClientRect();
      if (!place) throw new Error("No place for the rain");
      window.scrollBy(0, place.top + shown * place.height - innerHeight);
    }, part);

// The browser tells the page what is on the screen with the next picture, whatever the clock of the test says.
export const waitForSight = (page: Page) =>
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

// The clock of the test draws at each multiple of this. From another moment, the first drawing would come sooner, and the rain
// would fall in another way.
const DRAWING_MS = 16;

// From here on time only goes on when the test says so: a slow machine changes nothing.
export async function stopTimeAt(page: Page, part: number) {
  await loadDice(page);
  await page.clock.install();
  await page.goto("/");
  await showPart(page, part);
  await expect(page.locator(THINGS)).toHaveCount(THING_COUNT);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5000));
  const lateMs = await page.evaluate(() => performance.now());
  await page.clock.runFor(DRAWING_MS - (lateMs % DRAWING_MS));
}

type Spot = Readonly<{
  x: number;
  y: number;
  radius: number;
  transform: string;
}>;

// From the top left corner of the pit. By the center: the box of a thing that turned is larger than the thing.
export const readRain = (page: Page) =>
  page.evaluate(
    ([okis, things]) => {
      const pit = document.querySelector(okis)?.parentElement;
      if (!pit) throw new Error("No Okis");
      const place = pit.getBoundingClientRect();
      const read = (selector: string): Spot[] =>
        [...pit.querySelectorAll(selector)].map((body) => {
          const { left, right, top, bottom } = body.getBoundingClientRect();
          const { width, transform } = getComputedStyle(body);
          return {
            x: (left + right) / 2 - place.left,
            y: (top + bottom) / 2 - place.top,
            radius: parseFloat(width) / 2,
            transform,
          };
        });
      return {
        width: place.width,
        height: place.height,
        okis: read(okis),
        things: read(things),
      };
    },
    [OKIS, THINGS] as const,
  );
type Rain = Awaited<ReturnType<typeof readRain>>;

export const countFallen = ({ things }: Rain) =>
  things.filter(({ y, radius }) => y + radius > 1).length;

// Side by side around the center, on the floor, with no shift of the script.
export function expectToStand({ width, height, okis }: Rain) {
  expect(okis).toHaveLength(OKI_COUNT);
  for (const [place, { x, y, radius, transform }] of okis.entries()) {
    const gap = Math.min(0.195 * width, 3 * radius);
    expect(Math.abs(x - width / 2 - (place - 2) * gap)).toBeLessThan(1);
    expect(Math.abs(y - (height - radius))).toBeLessThan(1);
    expect(transform).toBe("none");
  }
}
