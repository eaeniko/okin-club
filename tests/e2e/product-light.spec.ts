import { expect, test, type Locator } from "@playwright/test";

const APP_COUNT = 5;

// The soft light behind a card: "product-light" in globals.css, not the light tone of a drawing.
const countLit = (parts: Locator) =>
  parts.evaluateAll(
    (all) =>
      all.filter((part) =>
        getComputedStyle(part).backgroundImage.startsWith("radial-gradient("),
      ).length,
  );

test("the section of each app on the landing has the light of the app behind it", async ({
  page,
}) => {
  await page.goto("/");
  const sections = page.locator("section[data-app]:has(.scroll-window)");

  await expect(sections).toHaveCount(APP_COUNT);
  expect(await countLit(sections)).toBe(APP_COUNT);
});

// LIT has it in its profile (spec 015).
for (const app of ["Forum", "Creators"])
  test(`the ${app} demo has the light of the app behind one card`, async ({
    page,
  }) => {
    await page.goto(`/#try-${app.toLowerCase()}`);
    const dialog = page.getByRole("dialog", { name: app });
    await expect(
      dialog.getByRole("heading", { level: 3 }).first(),
    ).toBeVisible();

    expect(await countLit(dialog.locator("*"))).toBe(1);
  });
