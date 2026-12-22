import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const BACKGROUND = "rgb(10, 9, 16)";

// Next.js's built-in 404 is styled with inline styles, which the site's policy blocks.
for (const address of ["/xx", "/pt/xx"]) {
  test(`AC-25: ${address} shows a readable 404 in both languages`, async ({
    page,
  }) => {
    const violations: string[] = [];
    page.on("console", (message) => {
      if (message.text().includes("Content Security Policy"))
        violations.push(message.text());
    });

    const response = await page.goto(address, { waitUntil: "networkidle" });

    expect(response?.status()).toBe(404);
    const html = page.locator("html");
    await expect(html).toHaveCSS("background-color", BACKGROUND);
    await expect(html).toHaveCSS("color-scheme", "dark");
    await expect(
      page.getByRole("link", { name: "Go to the home page" }),
    ).toHaveAttribute("href", "/");
    await expect(
      page.getByRole("link", { name: "Ir para a página inicial" }),
    ).toHaveAttribute("href", "/pt");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
    expect(violations).toEqual([]);

    // Next.js writes the <html> of this page and gives it no lang; each text carries its own.
    const { violations: accessibilityViolations } = await new AxeBuilder({
      page,
    })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .disableRules(["html-has-lang"])
      .analyze();
    expect(accessibilityViolations).toEqual([]);
  });
}
