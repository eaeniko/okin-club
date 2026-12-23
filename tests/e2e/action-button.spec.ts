import { expect, test, type Page } from "@playwright/test";
import { chooseMode } from "./effects-panel";

const LONGEST_SLIDE_MS = 250;
const LAST_LESSON_COURSE = "Everyday English";
const NEXT_LABEL = "Finished";

// Presses the button and gives every transition its new label ran, from the press until the label is still.
async function readLabelMotion(page: Page) {
  const course = page
    .getByRole("dialog", { name: "Skills" })
    .getByRole("listitem")
    .filter({ hasText: LAST_LESSON_COURSE });
  const button = course.getByRole("button");
  await expect(button).toBeVisible();
  // The demo falls onto the screen: wait for the end, or the title would still be moving with it.
  await page.waitForFunction(
    () =>
      !document
        .getAnimations()
        .some(
          (animation) =>
            animation instanceof CSSAnimation &&
            animation.animationName === "demo-fall",
        ),
  );
  await button.scrollIntoViewIfNeeded();
  const titleBox = () =>
    course.getByRole("heading", { name: LAST_LESSON_COURSE }).boundingBox();
  const before = await titleBox();

  const durations = await button.evaluate(async (element, label) => {
    const nextFrame = () =>
      new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });
    if (!(element instanceof HTMLElement)) throw new Error("No button");
    element.click();
    while (!element.textContent.includes(label)) await nextFrame();
    // One more frame: the transition starts with the first style of the new label.
    await nextFrame();
    const motions = Array.from(element.children).flatMap((part) =>
      part.getAnimations(),
    );
    const all = motions.map((motion) =>
      Number(motion.effect?.getComputedTiming().endTime),
    );
    await Promise.all(motions.map(({ finished }) => finished));
    return all;
  }, NEXT_LABEL);

  return { durations, before, after: await titleBox() };
}

test.describe("spec 004, AC-21: the new label of a button", () => {
  test("in Anime it slides in within 250 ms, and what is beside the button stays", async ({
    page,
  }) => {
    await page.goto("/#try-skills");

    const { durations, before, after } = await readLabelMotion(page);

    expect(durations.length).toBeGreaterThan(0);
    expect(Math.max(...durations)).toBeLessThanOrEqual(LONGEST_SLIDE_MS);
    expect(after).toEqual(before);
  });

  for (const mode of ["Simple", "Paused"])
    test(`in ${mode} it just changes`, async ({ page }) => {
      await page.goto("/");
      await chooseMode(page, mode);
      await page.keyboard.press("Escape");
      await page.evaluate(() => {
        location.hash = "try-skills";
      });

      const { durations, before, after } = await readLabelMotion(page);

      expect(durations).toEqual([]);
      expect(after).toEqual(before);
    });
});
