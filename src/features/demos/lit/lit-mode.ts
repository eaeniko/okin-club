export type Mode = "relaxed" | "challenge";
export const WEEK_DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;
export type WeekDay = (typeof WEEK_DAYS)[number];

export type Pace = Readonly<{
  mode: Mode;
  // Going up waits for the next season, so it is only marked.
  isChallengeNext: boolean;
  isRestToday: boolean;
  freeDays: readonly WeekDay[];
}>;
// How a day ended, that it has not ended yet, or that it has not come.
export type DayState = "done" | "rest" | "open" | "free" | "ahead";
export type Streak = Readonly<{ days: number; restsKept: number }>;

// What the sample player had before today.
const EARLIER_STREAK_DAYS = 6;
const EARLIER_RESTS_KEPT = 1;

// Written down, never read from the clock: the demo is the same on any date.
export const TODAY: WeekDay = "friday";
export const FREE_DAYS_MAX = 2;

export const START_PACE: Pace = {
  mode: "challenge",
  isChallengeNext: false,
  isRestToday: false,
  freeDays: ["saturday", "sunday"],
};

export function toggleFreeDay(pace: Pace, day: WeekDay): Pace {
  const { freeDays } = pace;
  if (freeDays.includes(day))
    return { ...pace, freeDays: freeDays.filter((chosen) => chosen !== day) };
  if (freeDays.length >= FREE_DAYS_MAX) return pace;
  return { ...pace, freeDays: [...freeDays, day] };
}

// In Relaxed a bad day already changes nothing, so no day is told apart.
export function isFreeDay({ mode, freeDays }: Pace, day: WeekDay) {
  return mode === "challenge" && freeDays.includes(day);
}

export function takeRest(pace: Pace): Pace {
  if (pace.mode === "relaxed" || pace.isRestToday) return pace;
  // The streak is already held, so a rest here would be spent for nothing.
  if (isFreeDay(pace, TODAY)) return pace;
  return { ...pace, isRestToday: true };
}

// Going down applies at once; going up is marked, and a second press unmarks it.
export function chooseMode(pace: Pace, chosen: Mode): Pace {
  if (chosen === pace.mode) return pace;
  if (chosen === "relaxed") return { ...pace, mode: chosen };
  return { ...pace, isChallengeNext: !pace.isChallengeNext };
}

// A finished day and a rest add one day the same; only the rest is spent. A free day adds and spends nothing.
export function readStreak(today: DayState): Streak {
  return {
    days: EARLIER_STREAK_DAYS + Number(today === "done" || today === "rest"),
    restsKept: EARLIER_RESTS_KEPT - Number(today === "rest"),
  };
}
