import { expect, test, type Page } from "@playwright/test";
import { effectsButton, expectModeOnButton } from "./effects-panel";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
// LIT has the strip of the site instead: demo-frame.spec.ts.
const APPS = ["Skills", "Tracker", "Forum", "Creators"];
const PAGES = [
  { address: "/", notice: "Demo: nothing is saved", close: "Close" },
  { address: "/pt", notice: "Demonstração: nada é salvo", close: "Fechar" },
];
const SCREENS = [
  { width: 390, height: 780, highestBar: 64 },
  { width: 1280, height: 720, highestBar: 64 },
  { width: 320, height: 640, highestBar: 80 },
];
const MODES = [
  { address: "/", group: "Effects", names: ["Anime", "Simple", "Paused"] },
  { address: "/pt", group: "Efeitos", names: ["Anime", "Simples", "Pausado"] },
];

async function openDemo(page: Page, address: string, app: string) {
  await page.goto(`${address}#try-${app.toLowerCase()}`);
  const dialog = page.getByRole("dialog", { name: app });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  // It falls onto the screen: nothing is measured on the way.
  await dialog.evaluate((element) =>
    Promise.all(element.getAnimations().map(({ finished }) => finished)),
  );
  return dialog;
}

async function readBox(place: ReturnType<Page["locator"]>) {
  const box = await place.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return {
    left: box.x,
    top: box.y,
    right: box.x + box.width,
    bottom: box.y + box.height,
  };
}

for (const { address, notice, close } of PAGES)
  for (const app of APPS)
    test(`AC-1 to AC-4: ${app} on ${address} has a bar of one line, and the effects button in the content, over nothing`, async ({
      page,
    }) => {
      for (const { width, height, highestBar } of SCREENS) {
        await page.setViewportSize({ width, height });
        const dialog = await openDemo(page, address, app);
        const title = dialog.getByRole("heading", { level: 2 });
        const closing = dialog.getByRole("button", { name: close });
        const effects = effectsButton(dialog);
        const scroller = dialog.getByRole("group", { name: app, exact: true });

        // Close is the only control before the content.
        const before = dialog.locator(
          "button:not([role=group] *), input:not([role=group] *), a:not([role=group] *)",
        );
        await expect(before).toHaveCount(1);
        const content = await readBox(scroller);
        expect(content.top).toBeLessThanOrEqual(highestBar);
        const name = await readBox(title);
        const closeBox = await readBox(closing);
        const noticeBox = await readBox(dialog.getByText(notice));
        expect(noticeBox.top).toBeGreaterThanOrEqual(name.bottom - 1);
        expect(noticeBox.bottom).toBeLessThanOrEqual(content.top);
        expect(noticeBox.right).toBeLessThanOrEqual(closeBox.left);
        await expect(dialog).toHaveAccessibleDescription(notice);

        const button = await readBox(effects);
        expect(button.top).toBeGreaterThanOrEqual(content.top);
        expect(button.right).toBeCloseTo(closeBox.right, 0);
        const covered = await dialog
          .locator("button:visible, input:visible, a:visible, h3, p:visible")
          .evaluateAll(
            (parts, { left, top, right, bottom }) =>
              parts
                .filter((part) => !part.closest("[popovertarget]"))
                .filter((part) => {
                  const box = part.getBoundingClientRect();
                  return (
                    box.left < right &&
                    box.right > left &&
                    box.top < bottom &&
                    box.bottom > top
                  );
                })
                .map((part) => part.textContent),
            button,
          );
        expect(covered).toEqual([]);

        const scrolled = await scroller.evaluate((element) => {
          element.scrollTop = element.scrollHeight;
          return element.scrollTop;
        });
        // A phone always scrolls; on a computer some demos fit whole.
        if (width < 1280) expect(scrolled).toBeGreaterThan(0);
        expect((await readBox(effects)).top).toBeCloseTo(
          button.top - scrolled,
          0,
        );
        await expect(dialog.getByText(notice)).toBeInViewport({ ratio: 1 });
        await expect(closing).toBeInViewport({ ratio: 1 });
        await page.goto("about:blank");
      }
    });

for (const { address, group, names } of MODES)
  for (const width of [195, 320, 390, 1280])
    test(
      `AC-5: on ${address} at ${String(width)} px the modes open right under the button, whole on the screen, and the choice counts`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.setViewportSize({ width, height: 640 });
        const dialog = await openDemo(page, address, "Skills");
        await effectsButton(dialog).click();
        const modes = dialog.getByRole("group", { name: group });
        for (const mode of names)
          await expect(modes.getByText(mode, { exact: true })).toBeInViewport({
            ratio: 1,
          });
        const button = await readBox(effectsButton(dialog));
        const panel = await readBox(dialog.locator("[popover]"));
        expect(panel.top).toBeGreaterThanOrEqual(button.bottom);
        expect(panel.top - button.bottom).toBeLessThanOrEqual(12);
        expect(panel.right).toBeCloseTo(button.right, 0);
        expect(panel.left).toBeGreaterThanOrEqual(0);
        for (const mode of names) {
          const name = await readBox(modes.getByText(mode, { exact: true }));
          expect(name.right).toBeLessThanOrEqual(panel.right);
          expect(name.left).toBeGreaterThanOrEqual(panel.left);
        }
        const last = names.at(-1) ?? "";
        await modes.getByText(last, { exact: true }).click();
        await expect(dialog.locator("[popover]")).toBeVisible();
        await expectModeOnButton(dialog, `${group}: ${last}`);
      },
    );

test(
  "AC-6: Esc closes the modes and leaves the demo open; the next Esc closes the demo",
  EVERY_BROWSER,
  async ({ page }) => {
    const dialog = await openDemo(page, "/", "Skills");
    const panel = dialog.locator("[popover]");
    await effectsButton(dialog).click();
    await expect(panel).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(dialog).toBeVisible();

    await effectsButton(dialog).click();
    await dialog.getByRole("heading", { level: 2 }).click();
    await expect(panel).toBeHidden();

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  },
);

test(
  "AC-6, AC-8: from Close, Tab goes to the effects button and then to the demo, and the modes close behind it",
  EVERY_BROWSER,
  async ({ page }) => {
    const dialog = await openDemo(page, "/", "Skills");
    const panel = dialog.locator("[popover]");
    await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(effectsButton(dialog)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(panel.getByRole("radio", { name: "Anime" })).toBeFocused();
    await page.keyboard.press("Tab");

    await expect(
      dialog.getByRole("button", { name: "Courses", exact: true }),
    ).toBeFocused();
    await expect(panel).toBeHidden();
  },
);

for (const address of ["/", "/roadmap"])
  test(`AC-10: on ${address} the effects button stays in the bottom left corner`, async ({
    page,
  }) => {
    for (const { width, height, margin } of [
      { width: 390, height: 780, margin: 12 },
      { width: 1280, height: 720, margin: 24 },
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(address);
      const { left, bottom } = await readBox(effectsButton(page));
      expect(left).toBeCloseTo(margin, 0);
      expect(height - bottom).toBeCloseTo(margin, 0);
    }
  });

test(
  "AC-5: the modes close when the content scrolls, so they never cross the bar",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    const dialog = await openDemo(page, "/", "Skills");
    await effectsButton(dialog).click();
    await expect(dialog.locator("[popover]")).toBeVisible();

    await dialog
      .getByRole("group", { name: "Skills", exact: true })
      .evaluate((element) => {
        element.scrollTop = 80;
      });

    await expect(dialog.locator("[popover]")).toBeHidden();
    await expect(dialog).toBeVisible();
  },
);

test("AC-6: on Safari, where a tap does not focus a button, the button still closes the modes after a choice", async ({
  page,
}) => {
  const dialog = await openDemo(page, "/", "Skills");
  const button = effectsButton(dialog);
  const panel = dialog.locator("[popover]");
  // What Safari does with the focus: it goes to the nearest parent that can have it.
  await button.evaluate((element) => {
    element.addEventListener("mousedown", (event) => {
      event.preventDefault();
      element.parentElement?.closest<HTMLElement>("[tabindex]")?.focus();
    });
  });
  await button.click();
  await panel.getByText("Simple", { exact: true }).click();
  await expect(panel).toBeVisible();

  await button.click();

  await expect(panel).toBeHidden();
  await expectModeOnButton(dialog, "Effects: Simple");
});
