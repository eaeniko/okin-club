import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { APP_IDS, type AppId } from "@/lib/app-ids";
import {
  DRAWING_ORDERS,
  drawingFile,
  drawingId,
  type DrawingOrder,
} from "@/lib/drawing-files";
import { mixColors } from "@/lib/effects/reaction-tones";
import { AppDrawing } from "../app-drawing";
import { DrawingSheet } from "../drawing-sheet";

const CSS = readFileSync(
  path.join(import.meta.dirname, "../../../globals.css"),
  "utf8",
);
const PUBLIC_FOLDER = "../../../../../public";
const SIX_DIGITS = /^#[0-9a-f]{6}$/i;
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const FILE_SIZE = "200";
const FRAME_ATTRIBUTES = ["viewBox", "stroke-linecap", "stroke-linejoin"];
// Their light is the white of the pages and of the popcorn (spec 011, "Decisions").
const WITHOUT_LIGHT_TONE = ["drawing-skills-0", "drawing-tracker-0"];
// A file flies over other things, so its glass is solid.
const GLASS = "fill-foreground/12";
const GLASS_TOKEN = "border";
// What the canvas of the reactions reads (src/lib/effects/reaction-tones.ts).
const CANVAS_TONES = [
  "foreground",
  "background",
  "drawing-line",
  "brand-outline",
];
const TEN_DRAWINGS = APP_IDS.flatMap((app) =>
  DRAWING_ORDERS.map((order) => ({ app, order })),
);

function readBlock(selector: string) {
  const start = CSS.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`globals.css has no block ${selector}`);
  const block = CSS.slice(start, CSS.indexOf("}", start));
  return new Map(
    [...block.matchAll(/--color-([\w-]+): ([^;]+);/g)].map(
      ([, name = "", value = ""]) => [name, value.trim()],
    ),
  );
}

function readTokens(app: AppId) {
  return new Map([
    ...readBlock("@theme"),
    ...readBlock("@theme static"),
    ...readBlock('[data-app]:not([data-app="base"])'),
    ...readBlock(`[data-app="${app}"]`),
  ]);
}

// The final color of a token: a hex as it is, a mix worked out.
function readColor(tokens: Map<string, string>, token: string): string {
  const value = tokens.get(token) ?? "";
  if (SIX_DIGITS.test(value)) return value.toLowerCase();
  const [, first, part, second] =
    /^color-mix\(\s*in srgb,\s*var\(--color-([\w-]+)\) (\d+)%,\s*var\(--color-([\w-]+)\)\s*\)$/.exec(
      value,
    ) ?? [];
  if (!first || !second)
    throw new Error(`Not a color this test can read: ${token} is "${value}"`);
  return mixColors(
    readColor(tokens, first),
    readColor(tokens, second),
    Number(part) / 100,
  );
}

function toHexOpacity(percent: string) {
  return Math.round((Number(percent) / 100) * 255)
    .toString(16)
    .padStart(2, "0");
}

// An image has no page around it: each color class becomes the "fill" or the "stroke" it stands for.
function paint(shape: Element, tokens: Map<string, string>) {
  for (const name of shape.classList) {
    const [, attribute, token, opacity] =
      /^(fill|stroke)-([a-z-]+)(?:\/(\d+))?$/.exec(name) ?? [];
    if (!attribute || !token) throw new Error(`Not a color class: ${name}`);
    if (token === "none") shape.setAttribute(attribute, token);
    else if (name === GLASS)
      shape.setAttribute(attribute, readColor(tokens, GLASS_TOKEN));
    else
      shape.setAttribute(
        attribute,
        readColor(tokens, token) + (opacity ? toHexOpacity(opacity) : ""),
      );
  }
  shape.removeAttribute("class");
}

function findPart(sheet: Element, id: string) {
  const part = sheet.querySelector(`[id="${id}"]`);
  if (!part) throw new Error(`The sheet has no ${id}`);
  return part.cloneNode(true) as Element;
}

// The <svg> of the page, with a size and with the shapes in the place of the <use>.
function createFile(app: AppId, order: DrawingOrder) {
  const sheet = render(<DrawingSheet />).container;
  const symbol = findPart(sheet, drawingId(app, order));
  const file = document.createElementNS(SVG_NAMESPACE, "svg");
  file.setAttribute("width", FILE_SIZE);
  file.setAttribute("height", FILE_SIZE);
  const drawing = render(<AppDrawing app={app} order={order} />).container;
  for (const name of FRAME_ATTRIBUTES)
    file.setAttribute(
      name,
      drawing.querySelector("svg")?.getAttribute(name) ?? "",
    );
  for (const [, clip = ""] of symbol.innerHTML.matchAll(/url\(#([\w-]+)\)/g))
    file.append(findPart(sheet, clip));
  file.append(...symbol.children);
  const tokens = readTokens(app);
  for (const shape of file.querySelectorAll("[class]")) paint(shape, tokens);
  return `${new XMLSerializer().serializeToString(file).replaceAll("><", ">\n<")}\n`;
}

describe("the ten drawings", () => {
  // Changed a drawing or a color? "pnpm test -u" writes the files again.
  it.each(TEN_DRAWINGS)(
    "spec 011, AC-9: the file of $app-$order is the drawing of the page, in the colors of its app",
    async ({ app, order }) => {
      await expect(createFile(app, order)).toMatchFileSnapshot(
        PUBLIC_FOLDER + drawingFile(app, order),
      );
    },
  );

  it.each(TEN_DRAWINGS)(
    "spec 011, AC-9: the file of $app-$order has a size, tones of its app and nothing the security policy blocks",
    ({ app, order }) => {
      const source = createFile(app, order);
      const tokens = readTokens(app);
      const colors = new Set(source.match(/#[0-9a-f]{6}\b/g));

      expect(source).toMatch(
        /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="200" height="200" viewBox="0 0 200 200"/,
      );
      expect(source).not.toMatch(/\b(?:style|class)\b/);
      expect(colors.size).toBeGreaterThanOrEqual(3);
      expect(colors).toContain(readColor(tokens, "product"));
      expect(colors).toContain(readColor(tokens, "drawing-deep"));
      expect(colors.has(readColor(tokens, "drawing-light"))).toBe(
        !WITHOUT_LIGHT_TONE.includes(drawingId(app, order)),
      );
    },
  );
});

describe("the sheet of the drawings", () => {
  it("spec 011, AC-9: its coordinates have one decimal at most", () => {
    const { container } = render(<DrawingSheet />);

    expect(container.innerHTML).not.toMatch(/\d\.\d{2}/);
  });
});

describe("the colors the canvas reads", () => {
  it.each(APP_IDS)(
    "spec 011, AC-9: the color of %s is a hex of six digits",
    (app) => {
      expect(readBlock(`[data-app="${app}"]`).get("product")).toMatch(
        SIX_DIGITS,
      );
    },
  );

  it.each(CANVAS_TONES)(
    "spec 011, AC-9: %s is a hex of six digits",
    (token) => {
      expect(readTokens("skills").get(token)).toMatch(SIX_DIGITS);
    },
  );
});
