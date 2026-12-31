import { expect, type Page } from "@playwright/test";
import { FONT_FILES } from "./late-fonts";

// The texts of /th have one of two sets of Thai letters for a whole visit (display: "optional", src/app/th/fonts.ts): the ones
// of Anuphan, or, when its file comes late, the ones of the system.
export const THAI_LETTERS = ["Anuphan", "system"] as const;
type ThaiLetters = (typeof THAI_LETTERS)[number];

const ADDRESS = "/th";
const EXTENSION = ".woff2";
const LATE_MESSAGE =
  "The file of Anuphan came late: this visit has the letters of the system";
const RELOAD_TIMEOUT = { timeout: 15_000 };

// By the width of a text: document.fonts says that the file came, not that the page uses it.
function isAnuphanUsed(page: Page) {
  return page.evaluate(() => {
    const measure = (family: string) => {
      const sample = document.createElement("span");
      sample.style.cssText = `position: absolute; white-space: nowrap; font: 40px ${family}`;
      sample.textContent = "หน้านี้แปลด้วยและผู้สร้าง";
      document.body.append(sample);
      const { width } = sample.getBoundingClientRect();
      sample.remove();
      return width;
    };
    return Math.abs(measure("Anuphan, serif") - measure("serif")) > 1;
  });
}

// The names of its files, from the CSS of the page.
async function readAnuphanFiles(page: Page) {
  const html = await (await page.request.get(ADDRESS)).text();
  const sheets = new Set(html.match(/\/_next\/static\/[^"\\]+\.css/g));
  const styles = await Promise.all(
    [...sheets].map(async (sheet) => (await page.request.get(sheet)).text()),
  );
  const faces = styles.join("").match(/@font-face\s*\{[^}]*\}/g) ?? [];
  const files = faces
    .filter((face) => /font-family:\s*"?Anuphan"?;/.test(face))
    .flatMap((face) => face.split("/"))
    .filter((part) => part.includes(EXTENSION))
    .map((part) => part.slice(0, part.indexOf(EXTENSION) + EXTENSION.length));
  expect(files).not.toEqual([]);
  return files;
}

// Opens /th with the letters asked for, and fails if it has the others.
export async function openWithLetters(page: Page, letters: ThaiLetters) {
  const open = async () => {
    await page.goto(ADDRESS);
    await page.evaluate(() => document.fonts.ready);
  };

  if (letters === "Anuphan") {
    // From the second time on the file is in the cache of the browser.
    await expect(async () => {
      await open();
      expect(await isAnuphanUsed(page), LATE_MESSAGE).toBe(true);
    }).toPass(RELOAD_TIMEOUT);
    return;
  }

  const files = await readAnuphanFiles(page);
  await page.route(FONT_FILES, (route) =>
    files.some((file) => route.request().url().includes(file))
      ? route.abort()
      : route.continue(),
  );
  await open();
  expect(await isAnuphanUsed(page)).toBe(false);
}
