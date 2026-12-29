import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { APP_IDS, type AppId } from "@/lib/app-ids";

const CSS = readFileSync(path.join(import.meta.dirname, "globals.css"), "utf8");
// WCAG 2.2 AA, for a text of any size.
const MIN_TEXT_CONTRAST = 4.5;

function readBlock(selector: string) {
  const start = CSS.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`globals.css has no block ${selector}`);
  const block = CSS.slice(start, CSS.indexOf("}", start));
  return [...block.matchAll(/--color-([\w-]+): ([^;]+);/g)].map(
    ([, name = "", value = ""]) => [name, value.trim()] as const,
  );
}

// In the order the browser applies them: the last one wins.
function readColor(app: AppId, token: string): string {
  const tokens = new Map([
    ...readBlock("@theme"),
    ...readBlock("[data-app]"),
    ...readBlock(`[data-app="${app}"]`),
  ]);
  const value = tokens.get(token) ?? "";
  const [, reference] = /^var\(--color-([\w-]+)\)$/.exec(value) ?? [];
  return reference ? readColor(app, reference) : value;
}

function measureLuminance(color: string) {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function measureContrast(first: string, second: string) {
  const [lighter = 0, darker = 0] = [first, second]
    .map(measureLuminance)
    .sort((one, other) => other - one);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("the colors of the apps", () => {
  it.each(APP_IDS)("the text on a button of %s can be read", (app) => {
    expect(
      measureContrast(
        readColor(app, "on-product"),
        readColor(app, "product-button"),
      ),
    ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });

  // The opening writes with the color of the page straight on the color of the app.
  it.each(APP_IDS)("the dark text on the color of %s can be read", (app) => {
    expect(
      measureContrast(readColor(app, "background"), readColor(app, "product")),
    ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });
});
