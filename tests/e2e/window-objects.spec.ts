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
// 195 and 640 are a phone of 390 px and a computer of 1280 px, both zoomed to 200%.
const NARROW_WIDTHS = [
  195, 320, 360, 383, 384, 390, 640, 768, 1024, 1280, 1439,
];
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
// The second thing is smaller, so it enters the screen later: that alone is a scroll of about 28 px.
const SECOND_LANDS_AFTER_PX = 60;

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

      const joinBoxes = (one: DOMRect, other: DOMRect) => {
        const left = Math.min(one.left, other.left);
        const top = Math.min(one.top, other.top);
        return new DOMRect(
          left,
          top,
          Math.max(one.right, other.right) - left,
          Math.max(one.bottom, other.bottom) - top,
        );
      };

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
            const whole = joinBoxes(box, painted);
            return {
              drawing: drawing?.getAttribute("href"),
              height: box.height,
              fromRight: edge.right - box.right,
              onWindow: box.bottom - edge.top,
              paintedOnWindow: painted.bottom - edge.top,
              touched: obstacles
                .filter((obstacle) => doBoxesTouch(whole, obstacle.box))
                .map(({ name }) => name),
              isInSection:
                whole.left >= own.left &&
                whole.right <= own.right &&
                whole.top >= own.top &&
                whole.bottom <= own.bottom,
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

function expectOnTheWindows(
  { apps, extraWidth }: Awaited<ReturnType<typeof readThings>>,
  width: number,
) {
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
      expect(thing.paintedOnWindow, place).toBeGreaterThan(-LARGEST_AIR_PX);
    }
  }
}

for (const { address } of LANDINGS) {
  test(
    `spec 011, AC-10: on ${address} the things stand on the window and cover nothing`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto(address);
      for (const width of NARROW_WIDTHS) {
        await page.setViewportSize({ width, height: SCREEN_HEIGHT });
        expectOnTheWindows(await readThings(page), width);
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
    // The margin is the room of the things: without them it would be an empty strip.
    for (const windowLink of await page.locator(WINDOW).all())
      await expect(windowLink).toHaveCSS("margin-top", "0px");
  });
}

for (const width of [320, 390])
  test(`spec 011, AC-10: at ${String(width)} px the things cover no address beside the button`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: SCREEN_HEIGHT });
    await page.goto("/pt");
    // Before it, React would take out what it did not write.
    await expect(page.locator(":root")).toHaveAttribute("data-effects-ready");
    // No app has an address yet: this is the link of app-section.tsx, in its place.
    await page
      .locator(`section:has(${WINDOW}) .press`)
      .evaluateAll((buttons) => {
        for (const button of buttons) {
          const link = document.createElement("a");
          const app = String(button.closest("section")?.id);
          link.href = `https://${app}.okin.club`;
          link.textContent = `${app}.okin.club`;
          link.className =
            "inline-flex min-h-11 items-center font-medium underline underline-offset-4";
          button.after(link);
        }
      });

    expectOnTheWindows(await readThings(page), width);
    await expect(page.locator(`section:has(${WINDOW}) .press + a`)).toHaveCount(
      APPS.length,
    );
  });

test("spec 011, AC-10: where the button fits beside the things, no strip is left empty", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");

  const { apps } = await readThings(page);

  for (const { app, belowTry, things } of apps)
    expect(belowTry, app).toBeLessThan(things[0]?.height ?? 0);
});

test("spec 011, AC-11: in Anime the things come from above, one after the other, never fade and land with a squash", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");

  const falls = await page
    .locator(`#forum ${THINGS}`)
    .evaluateAll(async (things) => {
      // Their place without the motion: the box around them, which has no height, is at the top of the window.
      const pageTop =
        Number(things[0]?.closest("a")?.offsetTop) +
        Number(things[0]?.closest("section")?.offsetTop);
      const readStep = (thing: Element) => {
        const { translate, scale, opacity } = getComputedStyle(thing);
        const [, down = "0"] = translate.split(" ");
        const [across = "1", up = across] = scale.split(" ");
        return {
          scrolled: window.scrollY,
          down: Number.parseFloat(down),
          across: Number.parseFloat(across),
          up: Number.parseFloat(up),
          opacity,
        };
      };
      const found = things.map((): ReturnType<typeof readStep>[] => []);
      const STEP_PX = 10;
      for (
        let top = pageTop - window.innerHeight * 1.2;
        top < pageTop - window.innerHeight * 0.3;
        top += STEP_PX
      ) {
        window.scrollTo(0, top);
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        for (const [order, thing] of things.entries())
          found[order]?.push(readStep(thing));
      }
      return found;
    });

  expect(falls).toHaveLength(2);
  const landings = falls.map((steps) => {
    expect(steps[0]?.down).toBeLessThan(-80);
    expect(new Set(steps.map(({ opacity }) => opacity))).toEqual(
      new Set(["1"]),
    );
    const squashed = steps.filter(
      ({ across, up }) => across > 1.05 && up < 0.9,
    );
    expect(squashed.length).toBeGreaterThan(0);
    for (const { down } of squashed) expect(Math.abs(down)).toBeLessThan(1);
    return steps.find(({ down }) => Math.abs(down) < 1)?.scrolled;
  });
  const [first = Number.NaN, second = Number.NaN] = landings;
  expect(second - first).toBeGreaterThan(SECOND_LANDS_AFTER_PX);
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

test("spec 011, AC-11: with reduced motion the things only stand there, in the same place", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  const inAnime = await readPlaces(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();

  for (const thing of await page.locator(THINGS).all())
    await expect(thing).toHaveCSS("animation-name", "none");
  expect(inAnime).toHaveLength(2 * APPS.length);
  expect(await readPlaces(page)).toEqual(inAnime);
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
