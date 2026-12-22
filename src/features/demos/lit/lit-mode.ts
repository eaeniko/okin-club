export const MODES = ["relaxed", "challenge"] as const;
export type Mode = (typeof MODES)[number];

export type Pace = Readonly<{
  mode: Mode;
  // Going up waits for the next season, so it is only marked.
  isChallengeNext: boolean;
  isRestToday: boolean;
}>;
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

export function readStreak({ isRestToday }: Pace): Streak {
  const restsToday = Number(isRestToday);
  return {
    days: EARLIER_STREAK_DAYS + restsToday,
    restsKept: EARLIER_RESTS_KEPT - restsToday,
  };
}
