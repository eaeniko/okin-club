import { expect, test, type Locator, type Page } from "@playwright/test";
import { effectsButton, openEffects } from "./effects-panel";
import {
  findLanguageList,
  languageButton,
  openLanguages,
} from "./language-list";
import { checkAxe, MIN_TARGET_HEIGHT, readCutTexts } from "./screen-checks";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const LANGUAGES = [
  { name: "English", tag: "en" },
  { name: "Português", tag: "pt-BR" },
  { name: "ไทย", tag: "th" },
];
const PORTUGUESE_ROADMAP = "/pt/roadmap";
const IS_CURRENT = "aria-current";
const LANDING_PATHS = ["/", "/pt", "/th"];
const ROADMAP_PATHS = ["/roadmap", PORTUGUESE_ROADMAP, "/th"];
const PAGES = [
  {
    address: "/",
    current: "English",
    buttonName: "Language: English",
    roadmapPath: "/roadmap",
    languagePaths: LANDING_PATHS,
  },
  {
    address: "/pt",
    current: "Português",
    buttonName: "Idioma: Português",
    roadmapPath: PORTUGUESE_ROADMAP,
    languagePaths: LANDING_PATHS,
  },
  {
    address: "/th",
    current: "ไทย",
    buttonName: "ภาษา: ไทย",
    roadmapPath: "/roadmap",
    languagePaths: LANDING_PATHS,
  },
  {
    address: "/roadmap",
    current: "English",
    buttonName: "Language: English",
    roadmapPath: "/roadmap",
    languagePaths: ROADMAP_PATHS,
  },
  {
    address: PORTUGUESE_ROADMAP,
    current: "Português",
    buttonName: "Idioma: Português",
    roadmapPath: PORTUGUESE_ROADMAP,
    languagePaths: ROADMAP_PATHS,
  },
];
const ONLY_HOME = "เฉพาะหน้าแรก";
const TRANSPARENT = "rgba(0, 0, 0, 0)";

const WIDTHS = [195, 303, 304, 320, 390, 639, 640, 759, 760, 1280];
// 19rem: below it the header has two lines.
const ONE_LINE_WIDTH = 304;
const ONE_LINE_HEIGHT = 61;
const SCREEN_HEIGHT = 640;
// The list hangs right under the header.
const MOST_GAP = 8;
// What the browser rounds.
const ROUNDING = 0.5;
const FAR_DOWN = 3000;

const findRoadmapLink = (page: Page) =>
  page.getByRole("banner").getByRole("link", { name: "Roadmap", exact: true });

async function readBox(part: Locator) {
  const box = await part.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return {
    ...box,
    right: box.x + box.width,
    bottom: box.y + box.height,
  };
}

// The two sides of the page, without its margins.
function readSides(page: Page) {
  return page
    .getByRole("banner")
    .locator(".page-width")
    .evaluate((element) => {
      const { left, right } = element.getBoundingClientRect();
      const { paddingLeft, paddingRight } = getComputedStyle(element);
      return {
        left: left + parseFloat(paddingLeft),
        right: right - parseFloat(paddingRight),
      };
    });
}

async function expectNothingCut(page: Page, place: Locator) {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBe(0);
  expect(await readCutTexts(place.locator("*"))).toEqual([]);
}

async function expectControlsToFit(page: Page, controls: Locator) {
  const sides = await readSides(page);
  const problems = await controls.evaluateAll(
    (all, { left, right, minSize, rounding }) =>
      all
        .filter((control) => {
          const box = control.getBoundingClientRect();
          return (
            box.width < minSize ||
            box.height < minSize ||
            box.left < left - rounding ||
            box.right > right + rounding
          );
        })
        .map((control) => control.textContent),
    { ...sides, minSize: MIN_TARGET_HEIGHT, rounding: ROUNDING },
  );
  expect(problems).toEqual([]);
}

async function checkClosedHeader(page: Page, width: number) {
  const header = page.getByRole("banner");
  await expectNothingCut(page, header);
  await expectControlsToFit(page, header.locator("a:visible, button:visible"));

  const [headerBox, logo, roadmap, button] = await Promise.all([
    readBox(header),
    readBox(header.getByRole("link").first()),
    readBox(findRoadmapLink(page)),
    readBox(languageButton(page)),
  ]);
  expect(roadmap.right).toBeLessThanOrEqual(button.x);
  expect(roadmap.y).toBeCloseTo(button.y, 0);
  if (width < ONE_LINE_WIDTH) {
    expect(roadmap.y).toBeGreaterThanOrEqual(logo.bottom - ROUNDING);
    return;
  }
  expect(roadmap.y).toBeCloseTo(logo.y, 0);
  expect(logo.right).toBeLessThanOrEqual(roadmap.x);
  expect(headerBox.height).toBeCloseTo(ONE_LINE_HEIGHT, 0);
}

async function checkOpenList(page: Page) {
  const list = findLanguageList(page);
  await expect(list).toBeInViewport({ ratio: 1 });
  await expectNothingCut(page, list);
  await expectControlsToFit(page, list.getByRole("link"));

  const [sides, header, box] = await Promise.all([
    readSides(page),
    readBox(page.getByRole("banner")),
    readBox(list),
  ]);
  expect(Math.abs(box.right - sides.right)).toBeLessThanOrEqual(ROUNDING);
  expect(box.x).toBeGreaterThanOrEqual(sides.left - ROUNDING);
  expect(box.y).toBeGreaterThanOrEqual(header.bottom);
  expect(box.y - header.bottom).toBeLessThanOrEqual(MOST_GAP);
}

async function openStill(page: Page, address: string, width: number) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height: SCREEN_HEIGHT });
  await page.goto(address);
  await page.evaluate(() => document.fonts.ready);
}

const scrollDown = (page: Page) =>
  page.evaluate((top) => {
    window.scrollTo(0, top);
  }, FAR_DOWN);

const waitForScript = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-effects-ready", "");

// Whether a screen reader hears that the list is open. The browser says it by itself, with no attribute to read.
async function readExpanded(page: Page, accessibleName: string) {
  const devtools = await page.context().newCDPSession(page);
  const { root } = await devtools.send("DOM.getDocument");
  const { nodes } = await devtools.send("Accessibility.queryAXTree", {
    nodeId: root.nodeId,
    role: "button",
    accessibleName,
  });
  await devtools.detach();
  const expanded: unknown = nodes[0]?.properties?.find(
    ({ name }) => name === "expanded",
  )?.value.value;
  return expanded;
}

for (const {
  address,
  current,
  buttonName,
  roadmapPath,
  languagePaths,
} of PAGES) {
  const isRoadmap = address === roadmapPath;

  test(`AC-1: the header of ${address} has the logo, the roadmap and the closed selector, and nothing else`, async ({
    page,
  }) => {
    await page.goto(address);

    await expect(
      page.getByRole("banner").locator("a:visible, button:visible"),
    ).toHaveText(["KINCLUB", "Roadmap", buttonName]);
    await expect(findLanguageList(page)).toBeHidden();
  });

  test(`AC-2: "Roadmap" on ${address} leads to ${roadmapPath}`, async ({
    page,
  }) => {
    await page.goto(address);
    const link = findRoadmapLink(page);
    const attributes = await link.evaluate(
      (element, names) => names.map((name) => element.getAttribute(name)),
      ["lang", "hreflang", IS_CURRENT],
    );

    const language = address === "/th" ? "en" : null;
    expect(attributes).toEqual([language, language, isRoadmap ? "page" : null]);
    // On a roadmap the address is already this one: the click alone would prove nothing.
    await expect(link).toHaveAttribute("href", roadmapPath);
    await link.click();
    await expect(page).toHaveURL(roadmapPath);
  });

  test(`AC-3, AC-4: the selector of ${address} lists the three languages and where each one leads`, async ({
    page,
  }) => {
    await page.goto(address);
    const list = await openLanguages(page);
    const links = list.getByRole("link");

    await expect(links).toHaveCount(LANGUAGES.length);
    for (const [index, { name, tag }] of LANGUAGES.entries()) {
      const link = links.nth(index);
      await expect(link).toContainText(name);
      await expect(link).toHaveAttribute("lang", tag);
      await expect(link).toHaveAttribute("hreflang", tag);
      await expect(link).toHaveAttribute("href", languagePaths[index] ?? "");
      await expect(link.locator("svg").first()).toBeVisible();
    }
    // Only a roadmap has no Thai page of its own.
    await expect(page.getByText(ONLY_HOME)).toHaveCount(isRoadmap ? 1 : 0);
    if (isRoadmap) {
      const note = links.last().getByText(ONLY_HOME);
      await expect(note).toBeVisible();
      const [noteBox, linkBox] = await Promise.all([
        readBox(note),
        readBox(links.last()),
      ]);
      expect(noteBox.y).toBeGreaterThan(linkBox.y + noteBox.height / 2);
    }
  });

  test(`AC-5: the selector of ${address} marks ${current}, and a click on it only loads the page again`, async ({
    page,
  }) => {
    await page.goto(address);
    const list = await openLanguages(page);

    for (const { name } of LANGUAGES) {
      const link = list.getByRole("link", { name });
      const background = await link.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      );
      if (name === current) {
        await expect(link).toHaveAttribute(IS_CURRENT, "page");
        // The flag and the check mark.
        await expect(link.locator("svg")).toHaveCount(2);
        expect(background).not.toBe(TRANSPARENT);
        continue;
      }
      await expect(link).not.toHaveAttribute(IS_CURRENT);
      await expect(link.locator("svg")).toHaveCount(1);
      expect(background).toBe(TRANSPARENT);
    }

    await page.evaluate(() => {
      document.documentElement.dataset.beforeClick = "";
    });
    await list.getByRole("link", { name: current }).click();
    await expect(page.locator("html[data-before-click]")).toHaveCount(0);
    await expect(page).toHaveURL(address);
    await expect(languageButton(page)).toBeVisible();
    await expect(list).toBeHidden();
  });

  test(`AC-6: closed, the selector of ${address} is a globe below 640 px and has the name from there up`, async ({
    page,
  }) => {
    await page.goto(address);
    const button = languageButton(page);
    const globe = button.locator("svg").first();
    const arrow = button.locator("svg").last();
    const readNameWidth = async () =>
      (await readBox(button.locator("> span"))).width;

    await page.setViewportSize({ width: 639, height: SCREEN_HEIGHT });
    await expect(globe).toBeVisible();
    await expect(arrow).toBeHidden();
    // One pixel wide: a text only for a screen reader.
    expect(await readNameWidth()).toBeLessThanOrEqual(1);
    await expect(button).toHaveAccessibleName(buttonName);

    await page.setViewportSize({ width: 640, height: SCREEN_HEIGHT });
    await expect(globe).toBeVisible();
    await expect(arrow).toBeVisible();
    expect(await readNameWidth()).toBeGreaterThan(1);
    await expect(button).toHaveAccessibleName(buttonName);

    expect(await readExpanded(page, buttonName)).toBe(false);
    await openLanguages(page);
    expect(await readExpanded(page, buttonName)).toBe(true);
  });

  test(
    `AC-8: on ${address} the list closes when the focus leaves it, and never before`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto(address);
      await waitForScript(page);
      const list = await openLanguages(page);

      await languageButton(page).focus();
      await list.getByRole("link").first().focus();
      await list.getByRole("link").last().focus();
      await expect(list).toBeVisible();

      await effectsButton(page).focus();
      await expect(list).toBeHidden();
      await expect(effectsButton(page)).toBeFocused();

      // Safari only stops at links if the person asks it to.
      if (test.info().project.name === "webkit") return;
      await openLanguages(page);
      await list.getByRole("link").last().focus();
      await page.keyboard.press("Tab");
      await expect(list).toBeHidden();
      await expect(page.locator(":focus")).toHaveCount(1);
      await expect(page.locator("header :focus")).toHaveCount(0);

      await openLanguages(page);
      await languageButton(page).focus();
      await page.keyboard.press("Shift+Tab");
      await expect(list).toBeHidden();
      await expect(findRoadmapLink(page)).toBeFocused();
    },
  );

  for (const width of WIDTHS)
    test(`AC-9: at ${String(width)} px the header of ${address} fits, closed and open, also after a scroll`, async ({
      page,
    }) => {
      await openStill(page, address, width);
      const header = page.getByRole("banner");
      const list = findLanguageList(page);
      await checkClosedHeader(page, width);
      await openLanguages(page);
      await checkOpenList(page);

      if (width < ONE_LINE_WIDTH) {
        await scrollDown(page);
        await expect(header).not.toBeInViewport();
        await expect(list).not.toBeInViewport();
        return;
      }
      await languageButton(page).press("Escape");
      await expect(list).toBeHidden();
      await scrollDown(page);
      await expect.poll(async () => (await readBox(header)).y).toBe(0);
      await openLanguages(page);
      await checkOpenList(page);
    });

  test(`AC-9: on ${address} an open list stays in the page when the window changes`, async ({
    page,
  }) => {
    await openStill(page, address, 1280);
    await openLanguages(page);
    for (const width of [760, 390, 303, 195]) {
      await page.setViewportSize({ width, height: SCREEN_HEIGHT });
      await checkOpenList(page);
    }

    // A phone that turns on its side.
    await page.setViewportSize({ width: 390, height: 844 });
    await checkOpenList(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await checkOpenList(page);
  });

  test(`on ${address} only one is open at a time, the languages or the effects`, async ({
    page,
  }) => {
    await page.goto(address);
    const list = await openLanguages(page);

    const panel = await openEffects(page);
    await expect(panel).toBeVisible();
    await expect(list).toBeHidden();

    await openLanguages(page);
    await expect(panel).toBeHidden();
  });

  for (const width of [390, 1280])
    test(`AC-12: axe finds no violation on ${address} at ${String(width)} px, with the selector closed and open`, async ({
      page,
    }) => {
      await openStill(page, address, width);
      await checkAxe(page);

      await openLanguages(page);
      await checkAxe(page);
    });
}

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  for (const { address, languagePaths } of PAGES) {
    test(
      `AC-7: on ${address} the keyboard opens and closes the list`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.goto(address);
        const button = languageButton(page);
        const list = findLanguageList(page);

        for (const key of ["Enter", "Space"]) {
          await button.press(key);
          await expect(list).toBeVisible();
          await page.keyboard.press("Escape");
          await expect(list).toBeHidden();
          await expect(button).toBeFocused();
        }

        // Safari only stops at links if the person asks it to.
        if (test.info().project.name === "webkit") return;
        await button.press("Enter");
        await page.keyboard.press("Tab");
        await expect(list.getByRole("link").first()).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(list).toBeHidden();
        await expect(button).toBeFocused();
      },
    );

    test(
      `AC-7: on ${address} a click opens the list, closes it, and follows its links`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.goto(address);
        const list = await openLanguages(page);

        await languageButton(page).click();
        await expect(list).toBeHidden();

        await openLanguages(page);
        // The margin of the page: nothing to press there.
        await page.mouse.click(5, 300);
        await expect(list).toBeHidden();

        for (const [index, path] of languagePaths.entries()) {
          await page.goto(address);
          await openLanguages(page);
          await list.getByRole("link").nth(index).click();
          await expect(page).toHaveURL(path);
        }
      },
    );
  }
});

// Safari before 17. No browser of these tests is that old: this one is told that it is, in the CSS and in the script.
for (const width of [195, 390, 1280])
  test(`without popover, at ${String(width)} px the three languages are links under the header`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", ({ message }) => errors.push(message));
    await page.addInitScript(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "hidePopover");
    });
    await page.route("**/*.css", async (route) => {
      const response = await route.fetch();
      const css = await response.text();
      await route.fulfill({
        response,
        body: css.replaceAll(
          "not selector(:popover-open)",
          "not selector(:no-such-state)",
        ),
      });
    });
    await openStill(page, "/roadmap", width);
    await waitForScript(page);

    await expect(page.locator(".language-button")).toBeHidden();
    const links = findLanguageList(page).getByRole("link");
    await expect(links).toHaveCount(LANGUAGES.length);
    for (const link of await links.all()) await expect(link).toBeVisible();
    await expectNothingCut(page, page.getByRole("banner"));
    await expectControlsToFit(page, links);
    const [roadmap, list] = await Promise.all([
      readBox(findRoadmapLink(page)),
      readBox(findLanguageList(page)),
    ]);
    expect(list.y).toBeGreaterThanOrEqual(roadmap.bottom - ROUNDING);

    await links.last().focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("header :focus")).toHaveCount(0);
    expect(errors).toEqual([]);

    await links.nth(1).click();
    await expect(page).toHaveURL(PORTUGUESE_ROADMAP);
  });

// A computer at 400% zoom, and a phone on its side at 200%.
for (const [width, height] of [
  [341, 162],
  [422, 165],
] as const)
  test(`AC-9: in a window of ${String(width)} x ${String(height)} px the last language can still be reached`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/roadmap");
    const list = await openLanguages(page);
    const last = list.getByRole("link").last();

    expect((await readBox(list)).bottom).toBeLessThanOrEqual(height);
    await list.hover();
    await page.mouse.wheel(0, height);
    await expect(last).toBeInViewport({ ratio: 1 });

    await page.mouse.wheel(0, -height);
    await expect(last).not.toBeInViewport({ ratio: 1 });
    await languageButton(page).focus();
    for (let step = 0; step < LANGUAGES.length; step += 1)
      await page.keyboard.press("Tab");
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 1 });
  });
