export type Mode = "relaxed" | "challenge";

export type Pace = Readonly<{
  mode: Mode;
  // Going up waits for the next season, so it is only marked.
  isChallengeNext: boolean;
  isRestToday: boolean;
}>;
// How a day ended, or that it has not ended yet.
export type DayState = "done" | "rest" | "open";
export type Streak = Readonly<{ days: number; restsKept: number }>;

// What the sample player had before today.
const EARLIER_STREAK_DAYS = 6;
const EARLIER_RESTS_KEPT = 1;

export const START_PACE: Pace = {
  mode: "challenge",
  isChallengeNext: false,
  isRestToday: false,
};

export function takeRest(pace: Pace): Pace {
  if (pace.mode === "relaxed" || pace.isRestToday) return pace;
  return { ...pace, isRestToday: true };
}

// Going down applies at once; going up is marked, and a second press unmarks it.
export function chooseMode(pace: Pace, chosen: Mode): Pace {
  if (chosen === pace.mode) return pace;
  if (chosen === "relaxed") return { ...pace, mode: chosen };
  return { ...pace, isChallengeNext: !pace.isChallengeNext };
}

// A finished day and a rest hold the streak the same; only the rest is spent.
export function readStreak(today: DayState): Streak {
  return {
    days: EARLIER_STREAK_DAYS + Number(today !== "open"),
    restsKept: EARLIER_RESTS_KEPT - Number(today === "rest"),
  };
}
