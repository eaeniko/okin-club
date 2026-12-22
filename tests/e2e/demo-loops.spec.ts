import { expect, test, type Locator, type Page } from "@playwright/test";

const MOST_TAB_STOPS = 40;

// Walks with Tab, as a person without a mouse does, until the element has the focus.
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let step = 0; step < MOST_TAB_STOPS; step += 1) {
    if (await target.evaluate((element) => element.matches(":focus"))) return;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

test("AC-10, AC-21: Skills, with the keyboard: a lesson finishes a course and unlocks an achievement", async ({
  page,
}) => {
  await page.goto("/#try-skills");
  const dialog = page.getByRole("dialog", { name: "Skills" });
  const course = dialog
    .getByRole("listitem")
    .filter({ hasText: "Everyday English" });
  const achievement = dialog
    .getByRole("listitem")
    .filter({ hasText: "Two on the shelf" });
  await expect(course.getByText("95%")).toBeVisible();
  await expect(achievement.getByText("Finish two courses")).toBeVisible();

  await tabTo(page, course.getByRole("button"));
  await page.keyboard.press("Enter");

  await expect(course.getByText("100%")).toBeVisible();
  await expect(achievement.getByText("Unlocked")).toBeVisible();
  await expect(course.getByRole("button", { name: "Finished" })).toBeFocused();
  await expect(dialog.getByRole("status")).toHaveText(
    "Everyday English: 20 of 20 lessons. Course finished! Achievement unlocked: Two on the shelf.",
  );
});
