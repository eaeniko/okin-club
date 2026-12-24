import type { ReactionKind } from "./reaction-kinds";
import type { Rect } from "./reaction-layout";
import { clamp } from "./reaction-timing";

export type ControlRoom = Readonly<{
  width: number;
  height: number;
  // The free space between the control and the right edge of the page.
  right: number;
}>;

// How long the white of the hit lasts. More than 150 would be too long for a flash (spec 011, AC-4).
export const FLASH_MS: Record<ReactionKind, number> = {
  complete: 90,
  unlock: 150,
  save: 0,
  next: 0,
  undo: 0,
  land: 0,
};

type Hit = Readonly<{ leanDeg: number; growth: number; runPx?: number }>;
// A landing is of the whole demo: no control was pressed.
const HITS: Record<Exclude<ReactionKind, "land">, Hit> = {
  save: { leanDeg: -5, growth: 0.07 },
  complete: { leanDeg: -13, growth: 0.15 },
  unlock: { leanDeg: -20, growth: 0.26 },
  undo: { leanDeg: 9, growth: -0.1 },
  next: { leanDeg: -22, growth: 0.05, runPx: 22 },
};
// So a wide control, or one of many lines, stays on a phone. The lean is measured before the growth, which adds to it.
const LIMITS = { growthPx: 21, leanPx: 10 };
const SPRING = {
  steps: 36,
  lengthS: 0.62,
  decay: 6.5,
  // How fast each part swings, in radians a second.
  leanSpeed: 14,
  runSpeed: 15,
  sizeSpeed: 21,
  // The hit holds its size for these, before the swing.
  heldSteps: 4,
  heightGrowth: 1.2,
};
const HALF_TURN_DEG = 180;
const SECOND_MS = 1000;
const DECIMALS = 3;

function limitHit(
  { leanDeg, growth, runPx = 0 }: Hit,
  { width, height, right }: ControlRoom,
) {
  const mostGrowth = (2 * LIMITS.growthPx) / width;
  const mostLean =
    (Math.atan((2 * LIMITS.leanPx) / height) * HALF_TURN_DEG) / Math.PI;
  return {
    lean: clamp(leanDeg, -mostLean, mostLean),
    growth: clamp(growth, -mostGrowth, mostGrowth),
    run: Math.min(runPx, right / 2),
  };
}

function write(value: number) {
  return value.toFixed(DECIMALS);
}

// The control is hit, leans with the stroke, and a spring brings it back to its place.
export function controlFrames(
  kind: ReactionKind,
  room: ControlRoom,
): Keyframe[] {
  if (kind === "land") return [];
  const { lean, growth, run } = limitHit(HITS[kind], room);
  const { steps, lengthS, decay, heldSteps, heightGrowth } = SPRING;
  const frames = Array.from({ length: steps }, (_, step) => {
    const time = (step / steps) * lengthS;
    const fade = Math.exp(-decay * time) * (1 - step / steps);
    const swing = Math.cos(SPRING.sizeSpeed * time);
    // In the swing, what is wider is also lower, and the other way round.
    const [across, down] = step < heldSteps ? [1, 1] : [swing, -swing];
    const runNow = run * fade * Math.cos(SPRING.runSpeed * time);
    const leanNow = lean * fade * Math.cos(SPRING.leanSpeed * time);
    const width = 1 + growth * fade * across;
    const height = 1 + growth * heightGrowth * fade * down;
    return {
      transform: `translateX(${write(runNow)}px) skewX(${write(leanNow)}deg) scale(${write(width)}, ${write(height)})`,
    };
  });
  return [...frames, { transform: "none" }];
}

type ControlPlace = Readonly<{ rest: Rect; matrix: DOMMatrix }>;

// Where the control is without its movement, and the movement it has now. Its box is no good for that: around a control
// that leans, it is larger than the control.
export function readControlPlace(control: Element): ControlPlace {
  const styles = getComputedStyle(control);
  const matrix = new DOMMatrix(styles.transform);
  const width = Number.parseFloat(styles.width);
  const height = Number.parseFloat(styles.height);
  const box = control.getBoundingClientRect();
  return {
    rest: {
      x: box.x + (box.width - width) / 2 - matrix.e,
      y: box.y + (box.height - height) / 2 - matrix.f,
      width,
      height,
    },
    matrix,
  };
}

// The browser writes a color you can see through as "rgba(1, 2, 3, 0)" or "color(srgb 1 1 1 / 0)".
const NO_COLOR = /^rgba\(.*, 0\)$|\/ 0\)$/;

// Not without a background of its own, and not when it is white already: a product button with the mouse on it has the color
// of the text of the page. Read it before the control moves: the flash is a background too.
export function canTurnWhite(control: Element) {
  const { backgroundColor } = getComputedStyle(control);
  const paper = getComputedStyle(document.body).color;
  return !NO_COLOR.test(backgroundColor) && backgroundColor !== paper;
}

// The ring of ":focus-visible" (globals.css): a gap of 3 px and a line of 3 px.
const FOCUS_RING_PX = 6;
const WITH_FOCUS_RING = ":focus-visible, :has(:focus-visible)";

// How far around the control the ring of the keyboard goes, on it or on the element inside it that was pressed.
export function measureFocusRing(control: Element) {
  return control.matches(WITH_FOCUS_RING) ? FOCUS_RING_PX : 0;
}

const FLASH: Keyframe = {
  backgroundColor: "var(--color-foreground)",
  color: "var(--color-background)",
};

// Animations, and not styles on the element: React and the security policy own those.
export function moveControl(control: Element, kind: ReactionKind): () => void {
  const { rest } = readControlPlace(control);
  const { clientWidth } = document.documentElement;
  const right = Math.max(0, clientWidth - rest.x - rest.width);
  const { width, height } = rest;
  const frames = controlFrames(kind, { width, height, right });
  if (frames.length === 0) return () => undefined;

  const canFlash = FLASH_MS[kind] > 0 && canTurnWhite(control);
  const animations = [control.animate(frames, SPRING.lengthS * SECOND_MS)];
  if (canFlash)
    animations.push(control.animate([FLASH, FLASH], FLASH_MS[kind]));
  return () => {
    for (const animation of animations) animation.cancel();
  };
}
