// Numbers between 0 and 1 that say how far each part of a drawing has come. Times in seconds.
const OVERSHOOT = 1.7;
const CUBE = 3;

export function clamp(value: number, low: number, high: number) {
  return Math.max(low, Math.min(high, value));
}

export function progress(time: number, start: number, duration: number) {
  return clamp((time - start) / duration, 0, 1);
}

export function easeOut(part: number) {
  return 1 - (1 - part) ** CUBE;
}

// Goes a little past the end and comes back: what makes a shape pop.
export function popOut(part: number) {
  const left = part - 1;
  return 1 + (OVERSHOOT + 1) * left ** CUBE + OVERSHOOT * left ** 2;
}

// Out at once, a little too far, and then it settles: what makes a hit. Past its end (a part over 1) it keeps getting
// smaller: the smoke of an undo leaves that way.
const SNAP = { overshoot: 0.12, peak: 0.28 };
export function snapOut(part: number) {
  const { overshoot, peak } = SNAP;
  if (part < peak) return (1 + overshoot) * easeOut(progress(part, 0, peak));
  return 1 + overshoot * (1 - (part - peak) / (1 - peak)) ** CUBE;
}

type StrokeTimes = Readonly<{ runS: number; dryStartS: number; dryS: number }>;

// The brush runs from the start of the reaction; later the paint leaves, from its first end to the last one.
export function spanStroke(
  time: number,
  { runS, dryStartS, dryS }: StrokeTimes,
) {
  return {
    from: easeOut(progress(time, dryStartS, dryS)),
    to: easeOut(progress(time, 0, runS)),
  };
}

type PuffTimes = Readonly<{
  startS: number;
  growS: number;
  holdS: number;
  leaveS: number;
}>;

// How large a lump of smoke is, in parts of its size: out at once, and later smaller until it is gone.
export function scalePuff(
  time: number,
  { startS, growS, holdS, leaveS }: PuffTimes,
) {
  const grow = snapOut(progress(time, startS, growS));
  return grow * (1 - progress(time, holdS, leaveS));
}
