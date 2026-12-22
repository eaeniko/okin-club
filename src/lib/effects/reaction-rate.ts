const MAX_DRAWN_REACTIONS = 3;
const RATE_WINDOW_MS = 1000;

// WCAG 2.3.1 counts the flashes of the whole page: at most three reactions start in any one second.
export function createReactionRate(): (nowMs: number) => boolean {
  let drawnAt: number[] = [];

  return (nowMs) => {
    drawnAt = drawnAt.filter((time) => nowMs - time < RATE_WINDOW_MS);
    if (drawnAt.length >= MAX_DRAWN_REACTIONS) return false;
    drawnAt.push(nowMs);
    return true;
  };
}
