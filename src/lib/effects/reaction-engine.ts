import {
  canTurnWhite,
  FLASH_MS,
  measureFocusRing,
  moveControl,
  readControlPlace,
} from "./control-motion";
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
    // Only of a control that cannot turn white itself, or that is white already: the first drawings of its stroke are white instead.
    flashTones: ReactionTones | null;
    stopMotion: () => void;
  }> & { button: Rect; matrix: DOMMatrix; ringPx: number; isWhite: boolean };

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
    textFont: read("--font-space-grotesk"),
  };
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  shot: Shot,
  screen: Size,
  time: number,
) {
  const { kind, word, gain, button, style } = shot;
  const label =
    gain === undefined ? null : { gain, size: measureGain(ctx, gain, style) };
  const moment = {
    ...style,
    time,
    life: REACTION_LIVES_MS[kind] / SECOND_MS,
    isMuted: kind === "undo",
  };
  if (word === null) {
    if (label === null) return;
    // Without a word, the gain takes its place.
    const { word: place } = placeReaction({
      button,
      screen,
      word: label.size,
      gain: null,
    });
    const { x, y } = place;
    drawGain(ctx, label.gain, { ...label.size, x, y }, moment);
    return;
  }
  const shape = measureWord(ctx, kind, word, style);
  const placed = placeReaction({
    button,
    screen,
    word: shape.box,
    gain: label?.size ?? null,
  });
  const wordPlace = { ...placed.word, scale: placed.wordScale };
  drawWord(ctx, shape, wordPlace, moment);
  if (label && placed.gain) drawGain(ctx, label.gain, placed.gain, moment);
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

function isFlashing({ kind, bornMs, flashTones }: Shot, nowMs: number) {
  return flashTones !== null && nowMs - bornMs < FLASH_MS[kind];
}

const PLACE_PARTS = ["x", "y", "width", "height"] as const;
const MATRIX_PARTS = ["a", "b", "c", "d", "e", "f"] as const;

// A button that left the page, or that is hidden, has no box: it keeps its last place and its last movement.
// Says if the control is somewhere else, or has another shape, since the last time.
function followControl(shot: Shot): boolean {
  if (shot.target.getClientRects().length === 0) return false;
  const { button, matrix: lastMatrix } = shot;
  const { rest, matrix } = readControlPlace(shot.target);
  shot.button = rest;
  shot.matrix = matrix;
  shot.ringPx = measureFocusRing(shot.target);
  return (
    PLACE_PARTS.some((part) => rest[part] !== button[part]) ||
    MATRIX_PARTS.some((part) => matrix[part] !== lastMatrix[part])
  );
}

// The control moves with every frame of the screen, and the drawing does not: between two drawings, only the paint that the
// control reached is taken away. A control at rest is left alone: each erase also thins the smooth edge around it.
function clearControls(canvas: HTMLCanvasElement, shots: readonly Shot[]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  for (const shot of shots)
    if (followControl(shot)) eraseButton(ctx, shot, shot.matrix);
}

function paint(
  canvas: HTMLCanvasElement,
  shots: readonly Shot[],
  nowMs: number,
  things: ShapeScene["things"],
) {
  const screen = resetCanvas(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scenes = shots.map((shot) => {
    followControl(shot);
    shot.isWhite = isFlashing(shot, nowMs);
    const { button, cornerRadius, isWhite, flashTones } = shot;
    const tones = isWhite && flashTones ? flashTones : shot.tones;
    const scene: ShapeScene = {
      button,
      cornerRadius,
      tones,
      screen,
      seed: shot.seed,
      things,
    };
    const time = HEAD_START_S + Math.max(0, nowMs - shot.bornMs) / SECOND_MS;
    return { shot, scene, time };
  });
  for (const { shot, scene, time } of scenes)
    drawShapes(ctx, shot.kind, scene, time);
  for (const { shot, time } of scenes) drawLabel(ctx, shot, screen, time);
  // Last: a word that arrives from close to the eye passes over the controls. Each one is looked at again: in Safari it goes on
  // moving while this code draws.
  for (const shot of shots) {
    followControl(shot);
    eraseButton(ctx, shot, shot.matrix);
  }
}

function createShot(
  target: Element,
  reaction: DrawnReaction,
  seed: number,
): Shot {
  const { rest: button, matrix } = readControlPlace(target);
  const radius = Number.parseFloat(
    getComputedStyle(target).borderTopLeftRadius,
  );
  const style = readStyle(target);
  const tones = createTones(style.colors);
  const { paper } = tones;
  return {
    ...reaction,
    target,
    button,
    matrix,
    ringPx: measureFocusRing(target),
    seed,
    bornMs: performance.now(),
    style,
    tones,
    flashTones: canTurnWhite(target)
      ? null
      : { ...tones, base: paper, light: paper },
    isWhite: false,
    cornerRadius: Math.min(radius, button.width / 2, button.height / 2),
    // Last: the flash changes the background that was read above.
    stopMotion: moveControl(target, reaction.kind),
  };
}

export type ReactionEngine = Readonly<{
  play: (target: Element, reaction: DrawnReaction) => void;
  // Without a target, stops everything.
  stop: (target?: Element) => void;
}>;

export function createReactionEngine(
  canvas: HTMLCanvasElement,
  things: ShapeScene["things"],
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
    // The white does not wait for the next drawing to leave: it would last longer than a flash may.
    if (shots.some((shot) => shot.isWhite && !isFlashing(shot, nowMs)))
      clock.reset();
    if (clock.isDue(nowMs)) paint(canvas, shots, nowMs, things);
    else clearControls(canvas, shots);
    frame = requestAnimationFrame(drawFrame);
  }

  function drop(target?: Element) {
    const dropped = shots.filter(
      (shot) => target === undefined || shot.target === target,
    );
    for (const shot of dropped) shot.stopMotion();
    shots = shots.filter((shot) => !dropped.includes(shot));
  }

  function stop(target?: Element) {
    drop(target);
    if (shots.length === 0) rest();
  }

  function play(target: Element, reaction: DrawnReaction) {
    seed += 1;
    // The newest reaction of a button takes the place of the one before.
    drop(target);
    shots = [...shots, createShot(target, reaction, seed)];
    // The answer to a click does not wait for the next drawing of another reaction.
    clock.reset();
    if (frame === 0) frame = requestAnimationFrame(drawFrame);
  }

  return { play, stop };
}
