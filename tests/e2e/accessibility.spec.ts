import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const ADDRESSES = ["/", "/pt"];
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
// A 390 px phone zoomed to 200%, the narrowest phone, both sides of the width where the header fits in
// one line, and both sides of the width where a showcase stands beside its text.
const WIDTHS = [195, 320, 759, 760, 1023, 1024];
const SCREEN_HEIGHT = 640;
const MIN_TARGET_HEIGHT = 44;
const PHONE = { width: 390, height: SCREEN_HEIGHT };
const DESKTOP = { width: 1280, height: SCREEN_HEIGHT };

const APPS = ["Skills", "LIT", "Tracker", "Forum", "Creators"];
const DEMO_WIDTHS = [195, 320];
const MOST_TAB_STOPS = 40;
const TAB_STOPS: Record<string, string[]> = {
  "/": [
    "Português",
    "Anime",
    ...APPS.map((app) => `#${app.toLowerCase()}`),
    "Call the Okis",
    ...APPS.flatMap((app) => [`Try ${app}`, `Open the ${app} demo`]),
    "tell us on Discord which one you want first.",
    "Meanwhile, follow along on Discord.",
    "Discord",
    "GitHub",
    "YouTube",
    "X",
    "Instagram",
    "LinkedIn",
  ],
  "/pt": [
    "English",
    "Anime",
    ...APPS.map((app) => `#${app.toLowerCase()}`),
    "Chamar os Okis",
    ...APPS.flatMap((app) => [
      `Testar o ${app}`,
      `Abrir a demonstração do ${app}`,
    ]),
    "conte no Discord qual você quer primeiro.",
    "Enquanto isso, acompanhe no Discord.",
    "Discord",
    "GitHub",
    "YouTube",
    "X",
    "Instagram",
    "LinkedIn",
  ],
};

// The name of the focused element, and whether the header, which stays at the top, hides it. A showcase
// taller than the space left under the header cannot fit whole: some of it has to show.
function readFocused(page: Page) {
  return page.locator(":focus").evaluate((element) => {
    const href = element.getAttribute("href") ?? "";
    const isSectionLink = href.startsWith("#") && !href.startsWith("#try-");
    const spokenText = [...element.childNodes]
      .filter(
        (node) =>
          !(node instanceof Element) ||
          node.getAttribute("aria-hidden") !== "true",
      )
      .map((node) => node.textContent)
      .join("");

    const { top, bottom, height } = element.getBoundingClientRect();
    const headerBottom =
      document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const hasRoom = height <= window.innerHeight - headerBottom;
    const isInHeader = element.closest("header") !== null;
    return {
      name:
        element.closest("label")?.textContent ??
        (isSectionLink ? href : spokenText),
      isCovered: !isInHeader && (hasRoom ? top : bottom) < headerBottom,
    };
  });
}

// A box that hides what does not fit would pass the check of the sideways scroll with its text cut.
function readCutTexts(elements: Locator) {
  return elements.evaluateAll((all) =>
    all
      .filter(
        (element) =>
          element instanceof HTMLElement &&
          !element.closest("noscript") &&
          !element.matches(".sr-only, legend, input") &&
          element.clientWidth > 0 &&
          element.scrollWidth > element.clientWidth + 1,
      )
      .map((element) => `${element.tagName}: ${element.textContent}`),
  );
}

function readLowTargets(targets: Locator) {
  return targets.evaluateAll(
    (all, minHeight) =>
      all
        .filter((target) => target.getBoundingClientRect().height < minHeight)
        .map((target) => `${target.tagName}: ${target.textContent}`),
    MIN_TARGET_HEIGHT,
  );
}

async function openDemo(page: Page, address: string, app: string) {
  await page.goto(`${address}#try-${app.toLowerCase()}`);
  const dialog = page.getByRole("dialog", { name: app });
  // Only a demo that is already there has titles of its own.
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  return dialog;
}

for (const address of ADDRESSES) {
  test(`AC-20: axe finds no violation on ${address}`, async ({ page }) => {
    await page.goto(address);

    const { violations } = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();

    expect(violations).toEqual([]);
  });

  for (const width of WIDTHS) {
    test(`AC-21: ${address} has no sideways scroll and no cut text at ${String(width)} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: SCREEN_HEIGHT });
      await page.goto(address);
      await page.evaluate(() => document.fonts.ready);

      const scrollWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(scrollWidth).toBeLessThanOrEqual(width);

      expect(await readCutTexts(page.locator("body *"))).toEqual([]);
    });
  }

  for (const screen of [DESKTOP, PHONE]) {
    test(`AC-21: Tab reaches everything on ${address} at ${String(screen.width)} px, visible and with its focus`, async ({
      page,
    }) => {
      await page.setViewportSize(screen);
      await page.goto(address);

      const expected = TAB_STOPS[address] ?? [];
      const reached: string[] = [];
      while (reached.length < expected.length) {
        await page.keyboard.press("Tab");
        const focused = page.locator(":focus");
        await expect(focused).toHaveCSS("outline-style", "solid");
        await expect(focused).toHaveCSS("outline-width", "3px");
        const { name, isCovered } = await readFocused(page);
        expect(isCovered, `${name} is under the header`).toBe(false);
        reached.push(name);
      }

      expect(reached).toEqual(expected);
    });
  }

  test(`AC-21: every button and stand-alone link of ${address} is at least 44 px high`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(address);

    expect(
      await readLowTargets(page.locator("button, label, a:not(p a)")),
    ).toEqual([]);
  });
}

test("AC-21: the keyboard of a phone makes the page smaller instead of covering it, and the zoom stays free", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    "content",
    "width=device-width, initial-scale=1, interactive-widget=resizes-content",
  );
});

test("AC-21: going back with Shift+Tab, the header covers nothing either", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  await page.getByRole("link", { name: "LinkedIn" }).focus();

  for (let step = 0; step < APPS.length * 2 + 2; step += 1) {
    await page.keyboard.press("Shift+Tab");
    const { name, isCovered } = await readFocused(page);
    expect(isCovered, `${name} is under the header`).toBe(false);
  }
});

for (const { screen, isLogoVisible } of [
  { screen: DESKTOP, isLogoVisible: true },
  { screen: PHONE, isLogoVisible: false },
]) {
  test(
    `AC-14: at ${String(screen.width)} px the effects control stays at the top, in one line, while the page scrolls`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(screen);
      await page.goto("/");
      await page.getByRole("heading", { name: "Ideas on the way" }).focus();
      await page.evaluate(() => {
        window.scrollTo(0, 3000);
      });

      const control = page.getByRole("group", { name: "Effects" });
      await expect(control).toBeInViewport({ ratio: 1 });
      const height = await control.evaluate(
        (element) => element.getBoundingClientRect().height,
      );
      expect(height).toBeLessThan(MIN_TARGET_HEIGHT * 2);
      const logo = page.getByRole("img", { name: "Okin Club" });
      if (isLogoVisible) await expect(logo).toBeInViewport();
      else await expect(logo).not.toBeInViewport();
    },
  );
}

test.describe("with a demo open", () => {
  // Paused from the start: nothing is caught halfway through a transition.
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const address of ADDRESSES)
    for (const app of APPS) {
      test(`AC-20: axe finds no violation on ${address} with ${app} open`, async ({
        page,
      }) => {
        await openDemo(page, address, app);

        const { violations } = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .analyze();

        expect(violations).toEqual([]);
      });

      test(`AC-21: ${app} fits a narrow phone on ${address}, with nothing cut and every button 44 px high`, async ({
        page,
      }) => {
        for (const width of DEMO_WIDTHS) {
          await page.setViewportSize({ width, height: SCREEN_HEIGHT });
          const dialog = await openDemo(page, address, app);
          await page.evaluate(() => document.fonts.ready);

          const rightmost = await dialog
            .locator("*")
            .evaluateAll((elements) =>
              Math.max(
                ...elements.map(
                  (element) => element.getBoundingClientRect().right,
                ),
              ),
            );
          expect(rightmost).toBeLessThanOrEqual(width);
          expect(await readCutTexts(dialog.locator("*"))).toEqual([]);
          expect(
            await readLowTargets(
              dialog.locator("button, label:has(input), input[type=text]"),
            ),
          ).toEqual([]);
          await page.goto("about:blank");
        }
      });
    }

  test("AC-21: with the colors of the system, the chosen effect and attribute still stand out", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    const dialog = await openDemo(page, "/", "LIT");
    await dialog.getByRole("button", { name: "Drink water" }).click();
    // The color is on the text in the effects control, and on the input behind it in the attributes.
    const readBackground = (option: string) =>
      dialog.getByRole("radio", { name: option }).evaluate((input) => {
        const text = input.nextElementSibling ?? input;
        const [own, behind] = [text, input].map(
          (element) => getComputedStyle(element).backgroundColor,
        );
        return own === "rgba(0, 0, 0, 0)" ? behind : own;
      });

    const chosenColor = await page.evaluate(() => {
      const sample = document.createElement("i");
      sample.style.backgroundColor = "SelectedItem";
      document.body.append(sample);
      return getComputedStyle(sample).backgroundColor;
    });

    for (const { chosen, other } of [
      { chosen: "Paused", other: "Simple" },
      { chosen: "Vigor", other: "Focus" },
    ]) {
      expect(await readBackground(chosen)).toBe(chosenColor);
      expect(await readBackground(other)).not.toBe(chosenColor);
    }
  });

  for (const app of APPS) {
    test(`AC-21: Tab reaches every control of ${app}, each with a visible focus`, async ({
      page,
    }) => {
      const dialog = await openDemo(page, "/", app);
      const reached = new Set<string>();
      for (let step = 0; step < MOST_TAB_STOPS; step += 1) {
        await page.keyboard.press("Tab");
        const focused = dialog.locator(":focus");
        // Between the last control and the first, the focus passes through the browser's own bar.
        if ((await focused.count()) === 0) continue;
        await expect(focused).toHaveCSS("outline-style", "solid");
        await expect(focused).toHaveCSS("outline-width", "3px");
        await expect(focused).toBeInViewport();
        reached.add(
          await focused.evaluate((element) =>
            String([...document.querySelectorAll("*")].indexOf(element)),
          ),
        );
      }

      // A group of radio buttons is one stop.
      const expected = await dialog
        .locator(
          "button, a, input:not([type=radio]), input:checked[type=radio]",
        )
        .count();
      expect(reached.size).toBe(expected);
    });
  }
});
