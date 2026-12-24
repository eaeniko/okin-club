import { expect, test, type Page } from "@playwright/test";
import { chooseMode } from "./effects-panel";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APPS = ["skills", "lit", "tracker", "forum", "creators"];
const LANDINGS = [
  { address: "/", linkText: "Open the LIT demo" },
  { address: "/pt", linkText: "Abrir a demonstração do LIT" },
];
const WINDOW = ".scroll-window";
const THINGS = ".window-object";
const SCREEN_HEIGHT = 900;
const NARROW_WIDTHS = [195, 320, 360, 390, 768, 1024, 1280, 1439];
const WIDE_WIDTH = 1440;
const PHONE = { width: 390, height: SCREEN_HEIGHT };
// From here up there is room for the second thing.
const TWO_THINGS_FROM = 384;
// Below it, a phone zoomed in, the text of a button breaks by itself.
const ONE_LINE_FROM = 320;
const DEEPEST_ON_WINDOW_PX = 6;
// Between the window and the box of the drawing, which leaves out half of its line: the potion is round and has a thick one.
const LARGEST_AIR_PX = 2;
const ROUNDING_PX = 0.05;
const SCROLL_STEP = 90;

// The things of every app at rest, each app with its window at the top of the screen, where every motion is over.
const readThings = (page: Page) =>
  page.evaluate(
    async (selectors) => {
      // Parts of the screen. A window taller than the screen only stops when it gets to the top.
      const AT_THE_TOP = 0.05;
      const IN_VIEW = 0.3;
      const MOST_FRAMES = 300;
      // A motion that ended keeps its last place, written with numbers.
      const STILL = /^(?:none|0px(?: 0px)?) (?:none|0deg) (?:none|1(?: 1)?)$/;
      const readMotion = (element: Element) => {
        const { translate, rotate, scale } = getComputedStyle(element);
        return [translate, rotate, scale].join(" ");
      };
      const waitUntilStill = async (parts: Element[]) => {
        for (let frame = 0; frame < MOST_FRAMES; frame += 1) {
          // The first frame is for the scroll to count.
          await new Promise(requestAnimationFrame);
          if (parts.every((part) => STILL.test(readMotion(part)))) return;
        }
        throw new Error(`Still moving: ${parts.map(readMotion).join(", ")}`);
      };
      const doBoxesTouch = (one: DOMRect, other: DOMRect) =>
        one.right > other.left &&
        one.left < other.right &&
        one.bottom > other.top &&
        one.top < other.bottom;

      const readLines = (root: Element) => {
        const lines: { name: string; box: DOMRect }[] = [];
        const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let text = texts.nextNode(); text; text = texts.nextNode()) {
          const name = text.textContent?.trim() ?? "";
          if (name === "") continue;
          const range = document.createRange();
          range.selectNodeContents(text);
          for (const box of range.getClientRects()) lines.push({ name, box });
        }
        return lines;
      };

      const scrollWindowTo = (windowLink: Element, partOfScreen: number) => {
        const { top } = windowLink.getBoundingClientRect();
        window.scrollBy(0, top - window.innerHeight * partOfScreen);
      };
      const isHit = (thing: Element) => {
        const box = thing.getBoundingClientRect();
        const hit = document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2,
        );
        return hit === null || thing.contains(hit);
      };

      const readApp = async (section: HTMLElement) => {
        const windowLink = section.querySelector(selectors.windowLink);
        if (!windowLink) throw new Error("No window");
        scrollWindowTo(windowLink, AT_THE_TOP);
        const things = [...section.querySelectorAll(selectors.things)].filter(
          (thing) => thing.getClientRects().length > 0,
        );
        await waitUntilStill([windowLink, ...things]);

        const edge = windowLink.getBoundingClientRect();
        const own = section.getBoundingClientRect();
        const main = section.closest("main") ?? section;
        const controls = [...main.querySelectorAll("a, button, input")]
          .filter((control) => control !== windowLink)
          .map((control) => ({
            name: `control ${control.textContent}`,
            box: control.getBoundingClientRect(),
          }));
        const obstacles = [...readLines(main), ...controls];
        const tryButton = section.querySelector(".press");
        if (!tryButton) throw new Error("No button");

        const places = {
          app: section.id,
          tryLines: new Set(readLines(tryButton).map(({ box }) => box.top))
            .size,
          belowTry: edge.top - tryButton.getBoundingClientRect().bottom,
          things: things.map((thing) => {
            const box = thing.getBoundingClientRect();
            const drawing = thing.querySelector("use");
            const painted = drawing?.getBoundingClientRect() ?? box;
            return {
              drawing: drawing?.getAttribute("href"),
              height: box.height,
              fromRight: edge.right - box.right,
              onWindow: box.bottom - edge.top,
              paintedOnWindow: painted.bottom - edge.top,
              touched: obstacles
                .filter((obstacle) => doBoxesTouch(box, obstacle.box))
                .map(({ name }) => name),
              isInSection:
                box.left >= own.left &&
                box.right <= own.right &&
                box.top >= own.top &&
                box.bottom <= own.bottom,
            };
          }),
        };
        // Away from the header, which would get the click at the top of the screen.
        scrollWindowTo(windowLink, IN_VIEW);
        return { ...places, hits: things.filter(isHit).length };
      };

      const apps = [];
      for (const section of document.querySelectorAll<HTMLElement>(
        `section[data-app]:has(${selectors.windowLink})`,
      ))
        apps.push(await readApp(section));
      const { scrollWidth, clientWidth } = document.documentElement;
      return { apps, extraWidth: scrollWidth - clientWidth };
    },
    { windowLink: WINDOW, things: THINGS },
  );

const readPlaces = async (page: Page) =>
  (await readThings(page)).apps.flatMap(({ things }) =>
    things.map(({ drawing, fromRight, onWindow }) => [
      drawing,
      Math.round(fromRight),
      Math.round(onWindow),
    ]),
  );

for (const { address } of LANDINGS) {
  test(
    `spec 011, AC-10: on ${address} the things stand on the window and cover nothing`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto(address);
      for (const width of NARROW_WIDTHS) {
        await page.setViewportSize({ width, height: SCREEN_HEIGHT });
        const { apps, extraWidth } = await readThings(page);

        expect(apps.map(({ app }) => app)).toEqual(APPS);
        expect(extraWidth, `the page at ${String(width)} px`).toBe(0);
        for (const { app, things, tryLines, hits } of apps) {
          const place = `${app} at ${String(width)} px`;
          const shown = [`#drawing-${app}-0`, `#drawing-${app}-1`];
          expect(
            things.map(({ drawing }) => drawing),
            place,
          ).toEqual(width < TWO_THINGS_FROM ? shown.slice(0, 1) : shown);
          if (width >= ONE_LINE_FROM) expect(tryLines, place).toBe(1);
          expect(hits, place).toBe(0);
          for (const thing of things) {
            expect(thing.touched, place).toEqual([]);
            expect(thing.isInSection, place).toBe(true);
            expect(thing.onWindow, place).toBeLessThanOrEqual(
              DEEPEST_ON_WINDOW_PX + ROUNDING_PX,
            );
            expect(thing.paintedOnWindow, place).toBeGreaterThan(
              -LARGEST_AIR_PX,
            );
          }
        }
      }
    },
  );

  test(`spec 011, AC-10: on ${address} at 1440 px the things are on the sides, and not on the window`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: WIDE_WIDTH, height: SCREEN_HEIGHT });
    await page.goto(address);

    const { apps } = await readThings(page);

    expect(apps.flatMap(({ things }) => things)).toEqual([]);
    await expect(page.locator(".side-object:visible")).toHaveCount(
      2 * APPS.length,
    );
  });
}

test("spec 011, AC-10: where the button fits beside the things, no strip is left empty", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");

  const { apps } = await readThings(page);

  for (const { app, belowTry, things } of apps)
    expect(belowTry, app).toBeLessThan(things[0]?.height ?? 0);
});

test("spec 011, AC-11: in Anime a thing comes from above, never fades and lands with a squash", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");

  const steps = await page
    .locator(`#forum ${THINGS}`)
    .first()
    .evaluate(async (thing) => {
      // Its place without the motion: the box around it, which has no height, is at the top of the window.
      const pageTop =
        Number(thing.closest("a")?.offsetTop) +
        Number(thing.closest("section")?.offsetTop);
      const found = [];
      const STEP_PX = 10;
      for (
        let top = pageTop - window.innerHeight * 1.2;
        top < pageTop - window.innerHeight * 0.3;
        top += STEP_PX
      ) {
        window.scrollTo(0, top);
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        const { translate, scale, opacity } = getComputedStyle(thing);
        const [, down = "0"] = translate.split(" ");
        const [across = "1", up = across] = scale.split(" ");
        found.push({
          down: Number.parseFloat(down),
          across: Number.parseFloat(across),
          up: Number.parseFloat(up),
          opacity,
        });
      }
      return found;
    });

  expect(steps[0]?.down).toBeLessThan(-80);
  expect(new Set(steps.map(({ opacity }) => opacity))).toEqual(new Set(["1"]));
  const squashed = steps.filter(({ across, up }) => across > 1.05 && up < 0.9);
  expect(squashed.length).toBeGreaterThan(0);
  for (const { down } of squashed) expect(Math.abs(down)).toBeLessThan(1);
});

for (const { address } of LANDINGS)
  test(`spec 011, AC-11: ${address} is never wider while the things fall`, async ({
    page,
  }) => {
    await page.goto(address);
    for (const width of [195, 320, 768, 1024]) {
      await page.setViewportSize({ width, height: SCREEN_HEIGHT });
      const widest = await page.evaluate(async (step) => {
        const { documentElement } = document;
        const lastApp = document.querySelector("#creators");
        const end =
          Number(lastApp?.getBoundingClientRect().bottom) + window.scrollY;
        let mostExtra = 0;
        for (let top = 0; top < end; top += step) {
          window.scrollTo(0, top);
          await new Promise(requestAnimationFrame);
          mostExtra = Math.max(
            mostExtra,
            documentElement.scrollWidth - documentElement.clientWidth,
          );
        }
        return mostExtra;
      }, SCROLL_STEP);
      expect(widest, `at ${String(width)} px`).toBe(0);
    }
  });

for (const mode of ["Simple", "Paused"])
  test(`spec 011, AC-11: in ${mode} the things are in the same place from the start`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    const inAnime = await readPlaces(page);
    await chooseMode(page, mode);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });

    for (const thing of await page.locator(THINGS).all())
      await expect(thing).toHaveCSS("animation-name", "none");
    expect(inAnime).toHaveLength(2 * APPS.length);
    expect(await readPlaces(page)).toEqual(inAnime);
  });

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("spec 011, AC-11: with reduced motion the things only stand there", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");

    const things = page.locator(THINGS);
    await expect(things).toHaveCount(2 * APPS.length);
    for (const thing of await things.all())
      await expect(thing).toHaveCSS("animation-name", "none");
    expect(await readPlaces(page)).toHaveLength(2 * APPS.length);
  });
});

for (const { address, linkText } of LANDINGS)
  test(`spec 011, AC-12: on ${address} a screen reader hears only the link of the window`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(address);
    const windowLink = page.locator(`#lit ${WINDOW}`);

    await expect(windowLink).toHaveAccessibleName(linkText);
    await expect(
      windowLink.locator(`[aria-hidden="true"] ${THINGS}`),
    ).toHaveCount(2);
  });
