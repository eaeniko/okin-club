import type { ReactionKind } from "./reaction-kinds";
import type { Rect, Size } from "./reaction-layout";
import { easeOut, popOut, progress } from "./reaction-timing";
import type { Canvas, ReactionColors } from "./shape-primitives";

export type LabelStyle = Readonly<{
  colors: ReactionColors;
  brandFont: string;
  textFont: string;
}>;

// Something small has no word (spec 011, AC-1).
type WordKind = Exclude<ReactionKind, "save">;
const WORD_SIZES_PX: Record<WordKind, number> = {
  complete: 43,
  unlock: 67,
  next: 36,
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
};
// How the word lands on the hit: from close to the eye, a little too far, and a short swing back.
const LANDING = {
  startScale: 1.9,
  landedScale: 0.92,
  lengthS: 0.13,
  swingDecay: 16,
  swingSpeed: 40,
};
// Gone a moment before the end of the life, so the last drawing never cuts it.
const LEAVE = { beforeEndS: 0.2, lengthS: 0.18 };
// Smaller than this there is nothing to see.
const SMALLEST_SCALE = 0.02;
const GAIN = {
  height: 28,
  padding: 12,
  delayS: 0.08,
  popS: 0.2,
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
  kind: WordKind,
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

export type Moment = Readonly<{ time: number; life: number; isMuted: boolean }>;

function landingScale(time: number) {
  const { startScale, landedScale, lengthS, swingDecay, swingSpeed } = LANDING;
  const landing = progress(time, 0, lengthS);
  if (landing < 1)
    return startScale - (startScale - landedScale) * easeOut(landing);
  const sinceHit = time - lengthS;
  const swing =
    Math.exp(-sinceHit * swingDecay) * Math.cos(sinceHit * swingSpeed);
  return 1 - (1 - landedScale) * swing;
}

function leavingScale({ time, life }: Moment) {
  return 1 - progress(time, life - LEAVE.beforeEndS, LEAVE.lengthS) ** 2;
}

// Nothing fades: a win lands from close to the eye, an undo only pops up, and both leave by getting smaller.
export function wordScale(moment: Moment): number {
  const { time, isMuted } = moment;
  const arrival = isMuted
    ? popOut(progress(time, 0, LANDING.lengthS))
    : landingScale(time);
  return arrival * leavingScale(moment);
}

function gainScale(moment: Moment) {
  const arrival = popOut(progress(moment.time, GAIN.delayS, GAIN.popS));
  return arrival * leavingScale(moment);
}

export function drawWord(
  ctx: Canvas,
  shape: WordShape,
  place: Rect & Readonly<{ scale: number }>,
  { colors, brandFont, ...moment }: LabelStyle & Moment,
) {
  const scale = wordScale(moment);
  if (scale < SMALLEST_SCALE) return;
  const letterColors = moment.isMuted
    ? { ink: colors.ink, front: colors.shade, back: colors.outline }
    : { ink: colors.ink, front: colors.paper, back: colors.product };
  ctx.save();
  ctx.translate(place.x + place.width / 2, place.y + place.height / 2);
  ctx.scale(place.scale * scale, place.scale * scale);
  ctx.rotate(WORD.tilt);
  ctx.transform(1, 0, WORD.slant, 1, 0, 0);
  ctx.font = `800 ${String(shape.sizePx)}px ${brandFont}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  let left = -shape.lineWidth / 2;
  for (const [index, { letter, width }] of shape.letters.entries()) {
    ctx.save();
    ctx.translate(left + width / 2, shape.ascent / 2);
    ctx.rotate(index % 2 === 0 ? -WORD.letterTilt : WORD.letterTilt);
    drawLetter(ctx, letter, shape.sizePx, letterColors);
    ctx.restore();
    left += width;
  }
  ctx.restore();
}

export function drawGain(
  ctx: Canvas,
  gain: string,
  { x, y, width, height }: Rect,
  { colors, textFont, ...moment }: LabelStyle & Moment,
) {
  const { isMuted } = moment;
  const scale = gainScale(moment);
  if (scale < SMALLEST_SCALE) return;
  const color = isMuted ? colors.shade : colors.gain;
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.scale(scale, scale);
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
