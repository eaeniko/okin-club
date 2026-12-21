import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ADDRESSES = ["/", "/pt"];
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
// A 390 px phone zoomed to 200%, the narrowest phone, then both sides of the width where the Oki joins
// the row of apps.
const SCREENS = [
  { width: 195, appRows: 2 },
  { width: 320, appRows: 1 },
  { width: 759, appRows: 1 },
  { width: 760, appRows: 1 },
];
const SCREEN_HEIGHT = 640;
const TAB_STOPS = [
  "language",
  "Skills",
  "Forum",
  "Tracker",
  "LIT",
  "Discord",
  "GitHub",
  "YouTube",
  "X",
  "Instagram",
  "LinkedIn",
  "pause",
];
// The two stops whose name changes with the language of the page.
const TRANSLATED_STOPS: Record<string, string> = {
  English: "language",
  Português: "language",
  "Pause animation": "pause",
  "Pausar animação": "pause",
};

for (const address of ADDRESSES) {
  test(`AC-13: axe finds no violation on ${address}`, async ({ page }) => {
    await page.goto(address);

    const { violations } = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();

    expect(violations).toEqual([]);
  });

  for (const { width, appRows } of SCREENS) {
    test(`AC-13: ${address} fits ${String(width)} px, with the app names apart`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: SCREEN_HEIGHT });
      await page.goto(address);
      await page.evaluate(() => document.fonts.ready);

      const scrollWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(scrollWidth).toBeLessThanOrEqual(width);

      const names = await page
        .getByRole("list")
        .getByRole("link")
        .evaluateAll((links) =>
          links.map((link) => {
            const textRange = document.createRange();
            textRange.selectNodeContents(link.querySelector("span") ?? link);
            const { left, right, top } = textRange.getBoundingClientRect();
            return { left, right, top: Math.round(top) };
          }),
        );
      expect(names).toHaveLength(4);
      expect(new Set(names.map(({ top }) => top)).size).toBe(appRows);
      for (const [index, name] of names.entries()) {
        const previous = names[index - 1];
        const previousRight = previous?.top === name.top ? previous.right : 0;
        expect(name.left).toBeGreaterThan(previousRight);
        expect(name.right).toBeLessThanOrEqual(width);
      }
    });
  }

  test(`AC-13: Tab reaches everything on ${address} and shows the focus`, async ({
    page,
  }) => {
    await page.goto(address);

    const reached: string[] = [];
    while (reached.length < TAB_STOPS.length) {
      await page.keyboard.press("Tab");
      const focused = page.locator(":focus");
      await expect(focused).toHaveCSS("outline-style", "solid");
      await expect(focused).toHaveCSS("outline-width", "3px");
      const name = await focused.evaluate(
        (element) => (element.closest("label") ?? element).textContent,
      );
      reached.push(TRANSLATED_STOPS[name] ?? name);
    }

    expect(reached).toEqual(TAB_STOPS);
  });
}
