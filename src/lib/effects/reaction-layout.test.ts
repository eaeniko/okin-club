import { describe, expect, it } from "vitest";
import { placeReaction, type Rect } from "./reaction-layout";

const EDGE = 8;
const BUTTON_HEIGHT = 48;
const SCREENS = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1280, height: 860 },
  // A phone turned sideways.
  { width: 568, height: 320 },
];
const BUTTON_WIDTHS = [44, 120, 200, 320, 480];
const WORDS = [
  { width: 110, height: 52 },
  { width: 330, height: 96 },
];
const GAINS = [
  null,
  { width: 62, height: 26 },
  { width: 150, height: 26 },
  { width: 230, height: 26 },
];
const PLACES = [0, 0.5, 1];
// Below this the word would be too small to read.
const SMALLEST_SCALE = 0.4;
const READABLE_SCALE = 0.8;

function doTouch(first: Rect, second: Rect) {
  return (
    first.x < second.x + second.width &&
    second.x < first.x + first.width &&
    first.y < second.y + second.height &&
    second.y < first.y + first.height
  );
}

const CASES = SCREENS.flatMap((screen) =>
  BUTTON_WIDTHS.filter((width) => width <= screen.width - 2 * EDGE).flatMap(
    (width) =>
      PLACES.flatMap((across) =>
        PLACES.map((down) => ({
          screen,
          button: {
            x: EDGE + (screen.width - 2 * EDGE - width) * across,
            y: EDGE + (screen.height - 2 * EDGE - BUTTON_HEIGHT) * down,
            width,
            height: BUTTON_HEIGHT,
          },
        })),
      ),
  ),
);

describe("placeReaction", () => {
  it.each(CASES)(
    "AC-16: keeps clear of the button $button on $screen",
    ({ screen, button }) => {
      for (const word of WORDS)
        for (const gain of GAINS) {
          const placed = placeReaction({ button, screen, word, gain });
          const parts = placed.gain
            ? [placed.word, placed.gain]
            : [placed.word];

          expect(placed.gain === null).toBe(gain === null);
          expect(placed.wordScale).toBeGreaterThanOrEqual(SMALLEST_SCALE);
          expect(placed.wordScale).toBeLessThanOrEqual(1);
          expect(placed.word.width).toBeCloseTo(word.width * placed.wordScale);
          for (const part of parts) {
            expect(doTouch(part, button)).toBe(false);
            expect(part.x).toBeGreaterThanOrEqual(0);
            expect(part.y).toBeGreaterThanOrEqual(0);
            expect(part.x + part.width).toBeLessThanOrEqual(screen.width);
            expect(part.y + part.height).toBeLessThanOrEqual(screen.height);
          }
          if (placed.gain)
            expect(doTouch(placed.word, placed.gain)).toBe(false);
        }
    },
  );

  it.each(PLACES)(
    "spec 011, AC-7: the largest word ends inside a small screen, above or below a control at %s of its height",
    (down) => {
      const screen = { width: 320, height: 568 };
      const button = {
        x: EDGE,
        y: EDGE + (screen.height - 2 * EDGE - BUTTON_HEIGHT) * down,
        width: screen.width - 2 * EDGE,
        height: BUTTON_HEIGHT,
      };

      const { word, wordScale } = placeReaction({
        button,
        screen,
        word: { width: 330, height: 90 },
        gain: null,
      });

      expect(wordScale).toBeGreaterThanOrEqual(READABLE_SCALE);
      expect(word.x).toBeGreaterThanOrEqual(0);
      expect(word.y).toBeGreaterThanOrEqual(0);
      expect(word.x + word.width).toBeLessThanOrEqual(screen.width);
      expect(word.y + word.height).toBeLessThanOrEqual(screen.height);
      expect(doTouch(word, button)).toBe(false);
    },
  );

  it("AC-16: with room, the word is whole, centered above the button, with the gain at its right", () => {
    const button = { x: 600, y: 400, width: 100, height: 48 };
    const placed = placeReaction({
      button,
      screen: { width: 1280, height: 860 },
      word: { width: 120, height: 60 },
      gain: { width: 60, height: 26 },
    });

    expect(placed.wordScale).toBe(1);
    expect(placed.word.x + placed.word.width / 2).toBe(650);
    expect(placed.word.y + placed.word.height).toBeLessThan(button.y);
    expect(placed.gain?.x).toBeGreaterThan(placed.word.x + placed.word.width);
  });
});
