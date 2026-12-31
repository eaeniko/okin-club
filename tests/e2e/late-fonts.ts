import type { Page } from "@playwright/test";

export const FONT_FILES = "**/*.woff2*";
const DELAY_MS = 1000;

// Each font file comes one second late, or only the ones asked for. Gives back the list of what was held, which grows with
// the page. Call it before the page opens.
export async function delayFonts(page: Page, files?: readonly string[]) {
  const held: string[] = [];
  await page.route(FONT_FILES, async (route) => {
    const { pathname } = new URL(route.request().url());
    if (!files || files.includes(pathname)) {
      held.push(pathname);
      await new Promise((resolve) => {
        setTimeout(resolve, DELAY_MS);
      });
    }
    await route.continue();
  });
  return held;
}
