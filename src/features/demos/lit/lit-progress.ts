import {
  isFreeDay,
  readStreak,
  TODAY,
  type DayState,
  type Pace,
  type WeekDay,
} from "./lit-mode";
import {
  readScore,
  readTodayTasks,
  type LitTask,
  type SampleTaskId,
} from "./lit-state";

export const ENERGY_MAX = 5;
// The level after the one the demo starts at.
export const GOAL_LEVEL = 5;

const READING_TASK: SampleTaskId = "read";
const READING_TASK_PAGES = 10;
export const QUEST_PAGES = 100;
// The reading task is already done when the demo opens, so the quest starts at 60.
const EARLIER_PAGES = 50;
const STREAK_GOAL_DAYS = 7;

// By how hard they are to earn, and never by how many people have them.
export const RARITIES = ["common", "rare", "epic"] as const;
export type Rarity = (typeof RARITIES)[number];

const PAST_DAYS = [
  { day: "monday", state: "done" },
  { day: "tuesday", state: "done" },
  { day: "wednesday", state: "rest" },
  { day: "thursday", state: "done" },
] as const;
const DAYS_AHEAD = ["saturday", "sunday"] as const;

export type LitState = Readonly<{ tasks: readonly LitTask[]; pace: Pace }>;

export function readQuestPages(tasks: readonly LitTask[]) {
  const isRead = tasks.some(({ id, isDone }) => id === READING_TASK && isDone);
  return EARLIER_PAGES + (isRead ? READING_TASK_PAGES : 0);
}

export function readEnergy(tasks: readonly LitTask[]) {
  return Math.min(ENERGY_MAX, tasks.filter(({ isDone }) => isDone).length);
}

// Counted, like everything else: a task undone, or a new one, opens the day again.
// A day with no task of its own is not done, or moving them all to tomorrow would earn it.
// On a free day one task is enough, and none is no loss.
export function readToday({ tasks, pace }: LitState): DayState {
  if (pace.isRestToday) return "rest";
  const todayTasks = readTodayTasks(tasks);
  if (isFreeDay(pace, TODAY))
    return todayTasks.some(({ isDone }) => isDone) ? "done" : "free";
  const isFinished =
    todayTasks.length > 0 && todayTasks.every(({ isDone }) => isDone);
  return isFinished ? "done" : "open";
}

// The days gone keep what happened, whatever days are free now.
export function readWeek(
  state: LitState,
): readonly Readonly<{ day: WeekDay; state: DayState }>[] {
  return [
    ...PAST_DAYS,
    { day: TODAY, state: readToday(state) },
    ...DAYS_AHEAD.map((day) => ({
      day,
      state: isFreeDay(state.pace, day)
        ? ("free" as const)
        : ("ahead" as const),
    })),
  ];
}

type AchievementRule = Readonly<{
  rarity: Rarity;
  isEarned: (state: LitState) => boolean;
}>;

const RULES = {
  // The sample player rested earlier this week.
  firstRest: { rarity: "common", isEarned: () => true },
  sevenDays: {
    rarity: "rare",
    isEarned: (state) => readStreak(readToday(state)).days >= STREAK_GOAL_DAYS,
  },
  ownTask: {
    rarity: "common",
    isEarned: ({ tasks }) => tasks.some(({ origin }) => origin === "person"),
  },
  selfKnowledge: {
    rarity: "common",
    isEarned: ({ tasks }) =>
      tasks.some(
        ({ attribute, firstAttribute, isAttributeChosen }) =>
          isAttributeChosen && attribute !== firstAttribute,
      ),
  },
  nextLevel: {
    rarity: "epic",
    isEarned: ({ tasks }) => readScore(tasks).level >= GOAL_LEVEL,
  },
} as const satisfies Record<string, AchievementRule>;
export type Achievement = keyof typeof RULES;
// The biggest is the last one.
export const ACHIEVEMENTS = Object.keys(RULES) as readonly Achievement[];

export function readRarity(achievement: Achievement): Rarity {
  return RULES[achievement].rarity;
}

export function readAchievements(state: LitState) {
  return Object.fromEntries(
    ACHIEVEMENTS.map((name) => [name, RULES[name].isEarned(state)]),
  ) as Readonly<Record<Achievement, boolean>>;
}

export function countAchievements(state: LitState) {
  return Object.values(readAchievements(state)).filter(Boolean).length;
}

// What one action earned, for its result message.
export function findNewAchievements(
  before: LitState,
  after: LitState,
): readonly Achievement[] {
  const had = readAchievements(before);
  const has = readAchievements(after);
  return ACHIEVEMENTS.filter((name) => has[name] && !had[name]);
}
