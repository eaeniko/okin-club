import type { ReactionKind } from "./reaction-kinds";
import type { Rect, Size } from "./reaction-layout";
import { easeOut, popOut, progress } from "./reaction-timing";
import type { Canvas, ReactionColors } from "./shape-primitives";

export type LabelStyle = Readonly<{
  colors: ReactionColors;
  brandFont: string;
  textFont: string;
}>;

const WORD_SIZES_PX: Record<ReactionKind, number> = {
  complete: 38,
  unlock: 50,
  save: 32,
  next: 32,
  undo: 30,
  land: 44,
};
const WORD = {
  // In radians: 7 and 5 degrees.
  tilt: -0.12,
  slant: -0.16,
  letterTilt: 0.09,
  spacing: 0.05,
  outline: 0.26,
  shadow: 0.11,
  staggerS: 0.045,
  popS: 0.2,
  leaveS: 0.28,
  leaveRise: 10,
  sink: 12,
  sinkS: 0.4,
};
const GAIN = {
  height: 28,
  padding: 12,
  delayS: 0.14,
  popS: 0.22,
  drop: 8,
  line: 2,
};

type WordShape = Readonly<{
  sizePx: number;
  letters: readonly Readonly<{ letter: string; width: number }>[];
  lineWidth: number;
  ascent: number;
  // The room the tilted word takes, with its outline.
  box: Size;
}>;

export function measureWord(
  ctx: Canvas,
  kind: ReactionKind,
  word: string,
  { brandFont }: LabelStyle,
): WordShape {
  const sizePx = WORD_SIZES_PX[kind];
  ctx.font = `800 ${String(sizePx)}px ${brandFont}`;
  const spacing = sizePx * WORD.spacing;
  const letters = Array.from(word, (letter) => ({
    letter,
    width: ctx.measureText(letter).width + spacing,
  }));
  const lineWidth = letters.reduce((sum, { width }) => sum + width, 0);
  const ascent = ctx.measureText(word).actualBoundingBoxAscent;
  const margin = sizePx * (WORD.outline + WORD.shadow);
  const rise = Math.abs(Math.sin(WORD.tilt));
  return {
    sizePx,
    letters,
    lineWidth,
    ascent,
    box: {
      width: lineWidth + ascent * (rise - WORD.slant) + margin,
      height: ascent + lineWidth * rise + margin,
    },
  };
}

export function measureGain(
  ctx: Canvas,
  gain: string,
  { textFont }: LabelStyle,
): Size {
  ctx.font = gainFont(textFont);
  return {
    width: ctx.measureText(gain).width + 2 * GAIN.padding,
    height: GAIN.height,
  };
}

function gainFont(textFont: string) {
  return `600 15px ${textFont}`;
}

function drawLetter(
  ctx: Canvas,
  letter: string,
  sizePx: number,
  colors: Readonly<{ ink: string; front: string; back: string }>,
) {
  const shadow = sizePx * WORD.shadow;
  ctx.lineWidth = sizePx * WORD.outline;
  ctx.strokeStyle = colors.ink;
  ctx.strokeText(letter, shadow, shadow);
  ctx.strokeText(letter, 0, 0);
  ctx.fillStyle = colors.back;
  ctx.fillText(letter, shadow, shadow);
  ctx.lineWidth = shadow;
  ctx.strokeText(letter, 0, 0);
  ctx.fillStyle = colors.front;
  ctx.fillText(letter, 0, 0);
}

type Moment = Readonly<{ time: number; life: number; isMuted: boolean }>;

// A win pops up and leaves upwards; an undo only sinks into its place and fades.
function wordShift({ time, life, isMuted }: Moment) {
  if (isMuted) return WORD.sink * (easeOut(progress(time, 0, WORD.sinkS)) - 1);
  return -WORD.leaveRise * progress(time, life - WORD.leaveS, WORD.leaveS);
}

export function drawWord(
  ctx: Canvas,
  shape: WordShape,
  place: Rect & Readonly<{ scale: number }>,
  { colors, brandFont, ...moment }: LabelStyle & Moment,
) {
  const { time, life, isMuted } = moment;
  const letterColors = isMuted
    ? { ink: colors.ink, front: colors.shade, back: colors.outline }
    : { ink: colors.ink, front: colors.paper, back: colors.product };
  // Close to the edge of the screen the word moves less, so it is never cut.
  const top = Math.max(0, place.y + wordShift(moment));
  ctx.save();
  ctx.translate(place.x + place.width / 2, top + place.height / 2);
  ctx.scale(place.scale, place.scale);
  ctx.rotate(WORD.tilt);
  ctx.transform(1, 0, WORD.slant, 1, 0, 0);
  ctx.globalAlpha = 1 - progress(time, life - WORD.leaveS, WORD.leaveS);
  ctx.font = `800 ${String(shape.sizePx)}px ${brandFont}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  let left = -shape.lineWidth / 2;
  for (const [index, { letter, width }] of shape.letters.entries()) {
    const arrival = progress(time, index * WORD.staggerS, WORD.popS);
    const grow = popOut(arrival);
    if (arrival > 0) {
      ctx.save();
      ctx.translate(left + width / 2, shape.ascent / 2);
      ctx.rotate(index % 2 === 0 ? -WORD.letterTilt : WORD.letterTilt);
      ctx.scale(grow, grow);
      drawLetter(ctx, letter, shape.sizePx, letterColors);
      ctx.restore();
    }
    left += width;
  }
  ctx.restore();
}

export function drawGain(
  ctx: Canvas,
  gain: string,
  { x, y, width, height }: Rect,
  { colors, textFont, time, life, isMuted }: LabelStyle & Moment,
) {
  const arrival = progress(time, GAIN.delayS, GAIN.popS);
  const color = isMuted ? colors.shade : colors.gain;
  ctx.save();
  ctx.globalAlpha =
    Math.min(1, arrival * 2) *
    (1 - progress(time, life - WORD.leaveS, WORD.leaveS));
  ctx.translate(
    x + width / 2,
    y + height / 2 + GAIN.drop * (1 - popOut(arrival)),
  );
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, height / 2);
  ctx.fillStyle = colors.ink;
  ctx.fill();
  ctx.lineWidth = GAIN.line;
  ctx.strokeStyle = isMuted ? colors.outline : color;
  ctx.stroke();
  ctx.font = gainFont(textFont);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(gain, 0, 1);
  ctx.restore();
}
