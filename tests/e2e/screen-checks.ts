import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
export const MIN_TARGET_HEIGHT = 44;
// A 390 px phone zoomed to 200%, the narrowest phone, a common one and a computer.
export const DEMO_WIDTHS = [195, 320, 390, 1280];

// A box that hides what does not fit would pass the check of the sideways scroll with its text cut. The words
// that cross the page are only a drawing, cut by the edges of the screen on purpose.
// <main> hides nothing: from 1240 px on, the opening goes past its margins to the edges of the screen. All inside it is looked at.
export function readCutTexts(elements: Locator) {
  return elements.evaluateAll((all) =>
    all
      .filter(
        (element) =>
          element instanceof HTMLElement &&
          !element.closest("noscript") &&
          !element.matches(
            "main, .sr-only, legend, input, :has(> .scroll-strip), .opening-color, .together, .together-band",
          ) &&
          element.textContent !== "" &&
          // One pixel wide: a text only for a screen reader.
          element.clientWidth > 1 &&
          element.scrollWidth > element.clientWidth + 1,
      )
      .map((element) => `${element.tagName}: ${element.textContent}`),
  );
}

export function readLowTargets(targets: Locator) {
  return targets.evaluateAll(
    (all, minHeight) =>
      all
        .filter((target) => target.getBoundingClientRect().height < minHeight)
        .map((target) => `${target.tagName}: ${target.textContent}`),
    MIN_TARGET_HEIGHT,
  );
}

export async function openDemo(page: Page, address: string, app: string) {
  await page.goto(`${address}#try-${app.toLowerCase()}`);
  const dialog = page.getByRole("dialog", { name: app });
  // Only a demo that is already there has titles of its own.
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  return dialog;
}

export async function checkAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .analyze();

  expect(violations).toEqual([]);
}

export async function checkFit(dialog: Locator, width: number) {
  const rightmost = await dialog.locator("*").evaluateAll((elements) =>
    Math.max(
      ...elements
        // What is only said has no line to break.
        .filter(
          (element) =>
            !element.closest("[role=status], [popovertarget] > span"),
        )
        // Nor does a drawing that its own edge cuts: only that edge counts.
        .filter((element) => {
          const drawing =
            element instanceof SVGElement ? element.ownerSVGElement : null;
          return !drawing || getComputedStyle(drawing).overflow === "visible";
        })
        .map((element) => element.getBoundingClientRect().right),
    ),
  );
  expect(rightmost).toBeLessThanOrEqual(width);
  expect(await readCutTexts(dialog.locator("*"))).toEqual([]);
  expect(
    await readLowTargets(
      dialog.locator(
        "button:visible, label:has(input):visible, input[type=text]:visible",
      ),
    ),
  ).toEqual([]);
}
