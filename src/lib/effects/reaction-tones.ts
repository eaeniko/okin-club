import type { ReactionColors, ReactionTones } from "./shape-primitives";

const HEX = { base: 16, digits: 2, channels: 3, shortLength: 3 };
// How much of the first color each mix has.
const PARTS = {
  light: 0.52,
  deep: 0.62,
  stroke: 0.55,
  smokeShade: 0.4,
  smokeFold: 0.66,
  grayFold: 0.68,
};

function readChannels(color: string) {
  const digits = color.replace("#", "");
  const isShort = digits.length === HEX.shortLength;
  return Array.from({ length: HEX.channels }, (_, index) => {
    const channel = isShort
      ? digits.charAt(index).repeat(HEX.digits)
      : digits.slice(index * HEX.digits, (index + 1) * HEX.digits);
    return Number.parseInt(channel, HEX.base);
  });
}

// Hex colors in: "part" of the first one, and the rest of the other.
export function mixColors(color: string, other: string, part: number): string {
  const rest = readChannels(other);
  const channels = readChannels(color).map((channel, index) =>
    Math.round(channel * part + (rest[index] ?? 0) * (1 - part))
      .toString(HEX.base)
      .padStart(HEX.digits, "0"),
  );
  return `#${channels.join("")}`;
}

export function createTones(colors: ReactionColors): ReactionTones {
  const { ink, paper, product, outline, drawingLine } = colors;
  const deep = mixColors(product, ink, PARTS.deep);
  return {
    ink,
    base: product,
    light: mixColors(product, paper, PARTS.light),
    deep,
    stroke: mixColors(product, deep, PARTS.stroke),
    paper,
    smoke: paper,
    smokeShade: mixColors(product, paper, PARTS.smokeShade),
    smokeFold: mixColors(product, paper, PARTS.smokeFold),
    gray: drawingLine,
    grayShade: outline,
    grayFold: mixColors(outline, ink, PARTS.grayFold),
  };
}
