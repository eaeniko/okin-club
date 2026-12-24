import {
  drawGain,
  drawWord,
  measureGain,
  measureWord,
  type LabelStyle,
} from "./draw-label";
import { createDrawingClock } from "./drawing-clock";
import { drawShapes, eraseButton } from "./draw-shapes";
import { REACTION_LIVES_MS, type ReactionKind } from "./reaction-kinds";
import { placeReaction, type Rect, type Size } from "./reaction-layout";
import { createTones } from "./reaction-tones";
import type { ReactionTones, ShapeScene } from "./shape-primitives";

type DrawnReaction = Readonly<{
  kind: ReactionKind;
  // Something small has none: only its gain shows.
  word: string | null;
  gain?: string;
}>;
type Shot = DrawnReaction &
  Readonly<{
    target: Element;
    bornMs: number;
    seed: number;
    cornerRadius: number;
    style: LabelStyle;
    tones: ReactionTones;
  }> & { button: Rect };

const SECOND_MS = 1000;
// The first drawing already shows something: the answer to a click is felt at once.
const HEAD_START_S = 0.04;
// More pixels than this cost time on a phone and nobody sees them.
const MAX_PIXEL_RATIO = 2;

function readStyle(target: Element): LabelStyle {
  const styles = getComputedStyle(target);
  const read = (name: string) => styles.getPropertyValue(name).trim();
  return {
    colors: {
      ink: read("--color-background"),
      paper: read("--color-foreground"),
      shade: read("--color-muted-foreground"),
      product: read("--color-product"),
      gain: read("--color-ring"),
      outline: read("--color-brand-outline"),
      drawingLine: read("--color-drawing-line"),
    },
    brandFont: read("--font-unbounded"),
    textFont: read("--font-fredoka"),
  };
}

function readRect(target: Element): Rect {
  const { x, y, width, height } = target.getBoundingClientRect();
  return { x, y, width, height };
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  shot: Shot,
  screen: Size,
  time: number,
) {
  const { kind, word, gain, button, style } = shot;
  const gainSize = gain === undefined ? null : measureGain(ctx, gain, style);
  const moment = {
    ...style,
    time,
    life: REACTION_LIVES_MS[kind] / SECOND_MS,
    isMuted: kind === "undo",
  };
  if (kind === "save" || word === null) {
    if (gain === undefined || gainSize === null) return;
    // Without a word, the gain takes its place.
    const { word: place } = placeReaction({
      button,
      screen,
      word: gainSize,
      gain: null,
    });
    drawGain(ctx, gain, { ...gainSize, x: place.x, y: place.y }, moment);
    return;
  }
  const shape = measureWord(ctx, kind, word, style);
  const placed = placeReaction({
    button,
    screen,
    word: shape.box,
    gain: gainSize,
  });
  const wordPlace = { ...placed.word, scale: placed.wordScale };
  drawWord(ctx, shape, wordPlace, moment);
  if (gain !== undefined && placed.gain)
    drawGain(ctx, gain, placed.gain, moment);
}

// Follows the size of the window; giving the canvas a size also cleans it.
function resetCanvas(canvas: HTMLCanvasElement): Size {
  const { clientWidth: width, clientHeight: height } = canvas;
  const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.getContext("2d")?.scale(ratio, ratio);
  return { width, height };
}

function paint(
  canvas: HTMLCanvasElement,
  shots: readonly Shot[],
  nowMs: number,
) {
  const screen = resetCanvas(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scenes = shots.map((shot) => {
    // A button that left the page keeps its last place.
    if (shot.target.isConnected) shot.button = readRect(shot.target);
    const { button, cornerRadius, tones } = shot;
    const scene: ShapeScene = {
      button,
      cornerRadius,
      tones,
      screen,
      seed: shot.seed,
    };
    const time = HEAD_START_S + Math.max(0, nowMs - shot.bornMs) / SECOND_MS;
    return { shot, scene, time };
  });
  for (const { shot, scene, time } of scenes)
    drawShapes(ctx, shot.kind, scene, time);
  for (const { shot, time } of scenes) drawLabel(ctx, shot, screen, time);
  // Last: a word that arrives from close to the eye passes over the controls.
  for (const { scene } of scenes) eraseButton(ctx, scene);
}

function createShot(
  target: Element,
  reaction: DrawnReaction,
  seed: number,
): Shot {
  const button = readRect(target);
  const radius = Number.parseFloat(
    getComputedStyle(target).borderTopLeftRadius,
  );
  const style = readStyle(target);
  return {
    ...reaction,
    target,
    button,
    seed,
    bornMs: performance.now(),
    style,
    tones: createTones(style.colors),
    cornerRadius: Math.min(radius, button.width / 2, button.height / 2),
  };
}

export type ReactionEngine = Readonly<{
  play: (target: Element, reaction: DrawnReaction) => void;
  // Without a target, stops everything.
  stop: (target?: Element) => void;
}>;

export function createReactionEngine(
  canvas: HTMLCanvasElement,
): ReactionEngine {
  let shots: Shot[] = [];
  let frame = 0;
  const clock = createDrawingClock();
  let seed = 0;

  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
    // An empty canvas keeps no memory while nothing reacts.
    canvas.width = 0;
    canvas.height = 0;
  }

  function drawFrame(nowMs: number) {
    shots = shots.filter(
      ({ kind, bornMs }) => nowMs - bornMs < REACTION_LIVES_MS[kind],
    );
    if (shots.length === 0) {
      rest();
      return;
    }
    if (clock.isDue(nowMs)) paint(canvas, shots, nowMs);
    frame = requestAnimationFrame(drawFrame);
  }

  function stop(target?: Element) {
    shots = target ? shots.filter((shot) => shot.target !== target) : [];
    if (shots.length === 0) rest();
  }

  function play(target: Element, reaction: DrawnReaction) {
    seed += 1;
    shots = [
      // The newest reaction of a button takes the place of the one before.
      ...shots.filter((shot) => shot.target !== target),
      createShot(target, reaction, seed),
    ];
    // The answer to a click does not wait for the next drawing of another reaction.
    clock.reset();
    if (frame === 0) frame = requestAnimationFrame(drawFrame);
  }

  return { play, stop };
}
