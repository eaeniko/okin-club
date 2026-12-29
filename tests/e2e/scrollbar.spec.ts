import { expect, test } from "@playwright/test";
import { openSampleApp } from "./sample-app/open-sample-app";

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

for (const view of ["Computer", "See it on a phone"])
  test(`spec 015, decision 1: in the view "${view}" a panel and its app are in the same place, to the pixel, over a page with a scrollbar`, async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    const dialog = await openSampleApp(page);
    await dialog.getByText(view, { exact: true }).click();
    const app = await dialog.locator(".demo-app").boundingBox();

    await dialog.getByRole("button", { name: "Open a panel" }).click();
    const panel = page.getByRole("dialog", { name: "New task" });
    await expect(panel).toBeVisible();

    expect(await panel.boundingBox()).toEqual(app);
    if (!app) throw new Error("The app is not on the screen");
    expect(app.x + app.width / 2).toBe(DESKTOP.width / 2);
  });
