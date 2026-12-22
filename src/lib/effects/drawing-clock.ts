const SECOND_MS = 1000;
// Each drawing stays for a moment, like animation made by hand. At 12 a second it looked slow (owner, 2026-12-22).
const DRAWINGS_PER_SECOND = 24;
const DRAWING_MS = SECOND_MS / DRAWINGS_PER_SECOND;

export type DrawingClock = Readonly<{
  isDue: (nowMs: number) => boolean;
  // The next question is answered with yes, whenever it comes.
  reset: () => void;
}>;

// A screen of 60 frames a second never matches 24 drawings: a late drawing does not delay the ones after it.
export function createDrawingClock(): DrawingClock {
  let dueMs = 0;
  return {
    isDue(nowMs) {
      const lateMs = nowMs - dueMs;
      if (lateMs < 0) return false;
      dueMs = (lateMs < DRAWING_MS ? dueMs : nowMs) + DRAWING_MS;
      return true;
    },
    reset() {
      dueMs = 0;
    },
  };
}
