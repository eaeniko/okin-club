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
