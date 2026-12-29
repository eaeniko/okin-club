import { expect, test, type Locator } from "@playwright/test";
import { waitForLanding } from "./open-demo";

// The text of the browser at 200%. It is a setting of the browser itself, so this file has one of its own: a larger text on <html>
// would leave the widths of the window measured in rem as they were.
const NORMAL_TEXT_PX = 16;
test.use({
  launchOptions: {
    args: [`--blink-settings=defaultFontSize=${String(NORMAL_TEXT_PX * 2)}`],
  },
});

const PHONE = { width: 390, height: 844 };
const TARGET_PX = 44;
const PAGES = [
  { address: "/", notice: /^Preview: / },
  { address: "/pt", notice: /^Prévia: / },
];

async function readBox(place: Locator) {
  const box = await place.boundingBox();
  if (!box) throw new Error("It is not on the screen");
  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

// The lines of a text, which may go past the box that has them.
const readWords = (place: Locator) =>
  place.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { top, bottom, right } = range.getBoundingClientRect();
    return { top, bottom, right };
  });

for (const { address, notice } of PAGES)
  test(`spec 015: with the text of the browser at 200%, on ${address} at 390 px the strip, the header and the bar of LIT grow, and the list still scrolls between them`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`${address}#try-lit`);
    const dialog = page.getByRole("dialog", { name: "LIT" });
    await expect(dialog.locator("[data-screen-title]")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await waitForLanding(page);

    const strip = await readBox(dialog.locator(".demo-strip"));
    const level = await readBox(
      dialog.getByRole("button", { name: /^(?:Level|Nível) / }),
    );
    const bar = await readBox(dialog.locator(".app-menu"));
    const create = await readBox(dialog.locator("[aria-haspopup=menu]"));
    for (const { height } of [strip, level, bar, create])
      expect(height).toBeGreaterThanOrEqual(TARGET_PX * 2);

    // The notice is whole, beside Close.
    const words = await readWords(
      dialog.locator(".demo-strip").getByText(notice).filter({ visible: true }),
    );
    const close = await readBox(
      dialog.getByRole("button", { name: /^(?:Close|Fechar)$/ }),
    );
    expect(words.top).toBeGreaterThanOrEqual(strip.y);
    expect(words.bottom).toBeLessThanOrEqual(strip.bottom);
    expect(words.right).toBeLessThanOrEqual(close.x);
    for (const name of await dialog.getByRole("tab").all()) {
      const tab = await readWords(name);
      expect(tab.top).toBeGreaterThanOrEqual(bar.y);
      expect(tab.bottom).toBeLessThanOrEqual(bar.bottom);
    }

    // The room of the list between the header and what floats: more than one control, of the size they have now.
    expect(create.y - level.bottom).toBeGreaterThan(TARGET_PX * 2 * 2);
    const scroller = dialog.locator(".demo-app > *");
    const scrolled = await scroller.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      return element.scrollTop;
    });
    expect(scrolled).toBeGreaterThan(0);
    const last = await readBox(
      dialog.getByRole("tabpanel").locator("section").last(),
    );
    expect(last.bottom).toBeLessThanOrEqual(create.y);
    expect(
      await scroller.evaluate((element) => element.scrollWidth),
    ).toBeLessThanOrEqual(PHONE.width);
  });
