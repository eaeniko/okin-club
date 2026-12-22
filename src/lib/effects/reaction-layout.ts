import { clamp } from "./reaction-timing";

export type Size = Readonly<{ width: number; height: number }>;
export type Rect = Size & Readonly<{ x: number; y: number }>;

type PlacementInput = Readonly<{
  button: Rect;
  screen: Size;
  word: Size;
  gain: Size | null;
}>;
type Placement = Readonly<{
  word: Rect;
  gain: Rect | null;
  wordScale: number;
}>;

const EDGE_GAP = 8;
const BUTTON_GAP = 10;
const PART_GAP = 6;
// A smaller word reads badly: another arrangement is tried first.
const READABLE_SCALE = 0.8;

type Arrangement = Readonly<{
  isAbove: boolean;
  isStacked: boolean;
  wordScale: number;
}>;

function freeHeight({ button, screen }: PlacementInput, isAbove: boolean) {
  const height = isAbove
    ? button.y
    : screen.height - (button.y + button.height);
  return Math.max(0, height - BUTTON_GAP - EDGE_GAP);
}

function arrange(
  input: PlacementInput,
  isAbove: boolean,
  isStacked: boolean,
): Arrangement {
  const { screen, word, gain } = input;
  const gainWidth = gain && !isStacked ? gain.width + PART_GAP : 0;
  const gainHeight = gain && isStacked ? gain.height + PART_GAP : 0;
  const width = screen.width - 2 * EDGE_GAP - gainWidth;
  const height = freeHeight(input, isAbove) - gainHeight;
  const wordScale = clamp(
    Math.min(width / word.width, height / word.height),
    0,
    1,
  );
  return { isAbove, isStacked, wordScale };
}

// In order of preference: above the button before below it, one line before two.
function chooseArrangement(input: PlacementInput): Arrangement {
  const preferred = arrange(input, true, false);
  const arrangements = [
    preferred,
    arrange(input, true, true),
    arrange(input, false, false),
    arrange(input, false, true),
  ];
  return (
    arrangements.find(({ wordScale }) => wordScale >= READABLE_SCALE) ??
    arrangements.reduce(
      (best, other) => (other.wordScale > best.wordScale ? other : best),
      preferred,
    )
  );
}

function placeAcross(center: number, width: number, screen: Size) {
  return clamp(center - width / 2, EDGE_GAP, screen.width - EDGE_GAP - width);
}

function placeInTwoLines(
  center: number,
  top: number,
  sizes: Readonly<{ word: Size; gain: Size; screen: Size }>,
) {
  const { word, gain, screen } = sizes;
  return {
    word: { ...word, x: placeAcross(center, word.width, screen), y: top },
    gain: {
      ...gain,
      x: placeAcross(center, gain.width, screen),
      y: top + word.height + PART_GAP,
    },
  };
}

// The word stays centered on the button while there is room, and the gain takes the side that fits.
function placeInOneLine(
  center: number,
  top: number,
  sizes: Readonly<{ word: Size; gain: Size; screen: Size }>,
) {
  const { word, gain, screen } = sizes;
  const gainSpace = gain.width + PART_GAP;
  const reach = word.width / 2 + gainSpace;
  const hasRoomAtRight = center + reach <= screen.width - EDGE_GAP;
  const isAtRight = hasRoomAtRight || center - reach < EDGE_GAP;
  const lineWidth = word.width + gainSpace;
  const wordOffset = isAtRight ? 0 : gainSpace;
  const lineX = clamp(
    center - word.width / 2 - wordOffset,
    EDGE_GAP,
    screen.width - EDGE_GAP - lineWidth,
  );
  const wordX = lineX + wordOffset;
  const height = Math.max(word.height, gain.height);
  return {
    word: { ...word, x: wordX, y: top + (height - word.height) / 2 },
    gain: {
      ...gain,
      x: isAtRight ? wordX + word.width + PART_GAP : lineX,
      y: top + (height - gain.height) / 2,
    },
  };
}

export function placeReaction(input: PlacementInput): Placement {
  const { button, screen, gain } = input;
  const { isAbove, isStacked, wordScale } = chooseArrangement(input);
  const word = {
    width: input.word.width * wordScale,
    height: input.word.height * wordScale,
  };
  const lineHeight = Math.max(word.height, gain?.height ?? 0);
  const stackHeight = word.height + PART_GAP + (gain?.height ?? 0);
  const height = isStacked && gain ? stackHeight : lineHeight;
  const top = isAbove
    ? button.y - BUTTON_GAP - height
    : button.y + button.height + BUTTON_GAP;
  const center = button.x + button.width / 2;

  if (gain === null) {
    const left = placeAcross(center, word.width, screen);
    return { word: { ...word, x: left, y: top }, gain: null, wordScale };
  }
  const place = isStacked ? placeInTwoLines : placeInOneLine;
  return { ...place(center, top, { word, gain, screen }), wordScale };
}
