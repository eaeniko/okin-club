import { expect, test, type Page } from "@playwright/test";
import { openProfile } from "./effects-panel";
import { waitForLanding } from "./open-demo";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const PHONE = { width: 390, height: 844 };
const COMPUTER = { width: 1280, height: 800 };
const PAGES = [
  { address: "/", list: "Achievements", phoneView: "See it on a phone" },
  { address: "/pt", list: "Conquistas", phoneView: "Ver no celular" },
];
// The most badges that fit side by side.
const COLUMNS = [
  { width: 195, columns: 1 },
  { width: 320, columns: 2 },
  { width: 390, columns: 2 },
  { width: 1280, columns: 3 },
];

async function openLit(page: Page, address = "/") {
  await page.goto(`${address}#try-lit`);
  const dialog = page.getByRole("dialog", { name: "LIT" });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await waitForLanding(page);
  return dialog;
}

for (const { address, list, phoneView } of PAGES)
  for (const { width, columns } of COLUMNS)
    test(`spec 015, AC-5c: on ${address} at ${String(width)} px the grid of the achievements has ${String(columns)} in a row, all inside the app`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      const dialog = await openLit(page, address);
      const readGrid = () =>
        dialog.getByRole("list", { name: list }).evaluate((grid) => {
          const app = grid.closest(".demo-app")?.getBoundingClientRect();
          const items = [...grid.children].map((item) =>
            item.getBoundingClientRect(),
          );
          return {
            columns: new Set(items.map(({ left }) => left)).size,
            isInside: items.every(
              ({ left, right }) =>
                app && left >= app.left && right <= app.right,
            ),
          };
        });
      const profile = await openProfile(dialog);
      await profile.getByRole("button", { name: list }).click();
      await expect(dialog.getByRole("heading", { name: list })).toBeFocused();
      // What comes in goes a little past its place.
      await page.waitForFunction(
        () =>
          !document
            .getAnimations()
            .some(
              (animation) =>
                animation instanceof CSSAnimation &&
                animation.animationName === "enter",
            ),
      );
      expect(await readGrid()).toEqual({ columns, isInside: true });

      if (width < COMPUTER.width) return;
      await dialog.getByText(phoneView).click();
      expect(await readGrid()).toEqual({ columns: 2, isInside: true });
    });

test(
  "spec 015, AC-5b: with the keyboard, to the achievements and back, and out of them by the name already chosen",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize(PHONE);
    const dialog = await openLit(page);
    const title = dialog.getByRole("heading", { name: "Achievements" });
    const profile = await openProfile(dialog);
    const row = profile.getByRole("button", { name: "Achievements 1 of 5" });

    await row.press("Enter");
    await expect(profile).toHaveCount(0);
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport({ ratio: 1 });

    await dialog
      .getByRole("button", { name: "Back to your profile" })
      .press("Enter");
    await expect(row).toBeFocused();

    await row.press("Enter");
    const today = dialog.getByRole("tab", { name: "Today" });
    await expect(today).toHaveAttribute("aria-selected", "true");
    await today.press("Enter");
    await expect(title).toHaveCount(0);
    await expect(dialog.getByRole("heading", { name: "Today" })).toBeVisible();
  },
);
