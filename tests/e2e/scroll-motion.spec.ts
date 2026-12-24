import { expect, test, type Page } from "@playwright/test";
import { chooseMode } from "./effects-panel";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const LANDINGS = ["/", "/pt"];
const PHONE = { width: 390, height: 780 };
const DESKTOP = { width: 1280, height: 800 };
const NARROWEST = { width: 195, height: 640 };
const SCROLL_STEP = 160;
const STILL = "none none none none";
const IN_PLACE = "matrix(1, 0, 0, 1, 0, 0)";
const EYES = "#forum .oki-eyes";
const MOVING_PARTS = [
  ".scroll-title",
  ".scroll-window",
  ".scroll-oki",
  ".scroll-line",
  ".scroll-icon",
  ".scroll-hop",
  ".scroll-strip",
  ".bad-day-cloud",
  ".idea-trail",
  ".window-object",
];

// The jump of an Oki starts and ends on the ground: it is only in the air between the two.
const LATER: Record<string, number> = { ".scroll-hop": 0.72 };
const IN_THE_MIDDLE = 0.4;

// Where the first of these parts is with only a bit of it on the screen, and later on. The scroll is the clock, so
// the same scroll always gives the same place.
function readPlaces(page: Page, part: string) {
  return page.evaluate(
    async ({ selector, laterPart }) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`Nothing is ${selector}`);
      const pageTop = element.getBoundingClientRect().top + window.scrollY;
      const readAt = async (partOfScreen: number) => {
        window.scrollTo(0, pageTop - window.innerHeight * partOfScreen);
        await new Promise((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        });
        const { translate, rotate, scale, transform } =
          getComputedStyle(element);
        return [translate, rotate, scale, transform].join(" ");
      };
      return { arriving: await readAt(0.93), later: await readAt(laterPart) };
    },
    { selector: part, laterPart: LATER[part] ?? IN_THE_MIDDLE },
  );
}

for (const screen of [DESKTOP, PHONE])
  for (const part of MOVING_PARTS)
    test(`spec 009, AC-6: ${part} moves with the scroll at ${String(screen.width)} px`, async ({
      page,
    }) => {
      await page.setViewportSize(screen);
      await page.goto("/");

      const { arriving, later } = await readPlaces(page, part);

      expect(arriving).not.toBe(later);
    });

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("spec 009, AC-6: the page moves with the scroll all the same", async ({
    page,
  }) => {
    await page.goto("/");
    const title = page.locator(".scroll-title").last();
    const arriving = await title.evaluate(
      (element) => getComputedStyle(element).transform,
    );

    await title.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, DESKTOP.height);

    expect(arriving).toContain("matrix");
    await expect(title).toHaveCSS("transform", IN_PLACE);
  });
});

test("spec 009, AC-6: an idea wakes up on its way to the middle of the screen", async ({
  page,
}) => {
  await page.goto("/");
  const awake = page.locator(".idea-awake").first();

  await page.evaluate(() => {
    const idea = document.querySelector(".idea");
    const pageTop = Number(idea?.getBoundingClientRect().top) + window.scrollY;
    window.scrollTo(0, pageTop - window.innerHeight * 0.95);
  });
  await expect(awake).toHaveCSS("opacity", "0");

  await page.evaluate(() => {
    document.querySelector(".idea")?.scrollIntoView({ block: "center" });
  });
  await expect(awake).toHaveCSS("opacity", "1");
});

for (const mode of ["Simple", "Paused"])
  test(
    `spec 009, AC-7: in ${mode} nothing moves with the scroll`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      await chooseMode(page, mode);

      for (const part of MOVING_PARTS) {
        const { arriving, later } = await readPlaces(page, part);
        expect(arriving, part).toBe(later);
        expect(arriving, part).toBe(STILL);
      }
    },
  );

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: PHONE });

  test("spec 009, AC-8: the eyes of the Okis follow the page", async ({
    page,
  }) => {
    await page.goto("/");

    const { arriving, later } = await readPlaces(page, EYES);

    expect(arriving).toContain("matrix");
    expect(arriving).not.toBe(later);
  });

  for (const mode of ["Simple", "Paused"])
    test(`spec 009, AC-7: in ${mode} the eyes stay still`, async ({ page }) => {
      await page.goto("/");
      await chooseMode(page, mode);

      const { arriving, later } = await readPlaces(page, EYES);

      expect([arriving, later]).toEqual([STILL, STILL]);
    });
});

test("spec 009, AC-8: with a mouse the scroll leaves the eyes alone", async ({
  page,
}) => {
  await page.goto("/");

  const { arriving, later } = await readPlaces(page, EYES);

  expect(arriving).toBe(later);
});

for (const address of LANDINGS)
  for (const screen of [DESKTOP, PHONE, NARROWEST])
    test(
      `spec 009, AC-9: ${address} is never wider than a screen of ${String(screen.width)} px, wherever the scroll is`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.setViewportSize(screen);
        await page.goto(address);

        const widest = await page.evaluate(async (step) => {
          const { documentElement } = document;
          let mostExtra = 0;
          for (let top = 0; top < documentElement.scrollHeight; top += step) {
            window.scrollTo(0, top);
            await new Promise(requestAnimationFrame);
            mostExtra = Math.max(
              mostExtra,
              documentElement.scrollWidth - documentElement.clientWidth,
            );
          }
          return mostExtra;
        }, SCROLL_STEP);

        expect(widest).toBe(0);
      },
    );
