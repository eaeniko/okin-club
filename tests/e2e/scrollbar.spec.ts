import { expect, test } from "@playwright/test";

const LANDINGS = ["/", "/pt"];
const DESKTOP = { width: 1280, height: 800 };

// The headless browser hides the bar of the scroll. On most computers with Windows it takes about 15 px, and 100vw
// counts them as if they were free.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

for (const address of LANDINGS)
  test(`spec 009, AC-9: ${address} has no sideways scroll beside a scrollbar that takes up space`, async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(address);

    const { bar, extra } = await page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      return {
        bar: window.innerWidth - clientWidth,
        extra: scrollWidth - clientWidth,
      };
    });

    expect(bar, "the bar takes up space").toBeGreaterThan(0);
    expect(extra).toBe(0);
  });
