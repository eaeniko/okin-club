import { readStreak, type DayState, type Pace } from "./lit-mode";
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

export const ACHIEVEMENTS = [
  "firstRest",
  "sevenDays",
  "ownTask",
  "selfKnowledge",
  "nextLevel",
] as const;
export type Achievement = (typeof ACHIEVEMENTS)[number];

export type LitState = Readonly<{ tasks: readonly LitTask[]; pace: Pace }>;

export function readQuestPages(tasks: readonly LitTask[]) {
  const isRead = tasks.some(({ id, isDone }) => id === READING_TASK && isDone);
  return EARLIER_PAGES + (isRead ? READING_TASK_PAGES : 0);
}

export function readEnergy(tasks: readonly LitTask[]) {
  return Math.min(ENERGY_MAX, tasks.filter(({ isDone }) => isDone).length);
}

// Counted, like everything else: a task undone, or a new one, opens the day again.
// A day with no task of its own is open too, or moving them all to tomorrow would earn it.
export function readToday({ tasks, pace }: LitState): DayState {
  if (pace.isRestToday) return "rest";
  const todayTasks = readTodayTasks(tasks);
  const isFinished =
    todayTasks.length > 0 && todayTasks.every(({ isDone }) => isDone);
  return isFinished ? "done" : "open";
}

export function readAchievements(
  state: LitState,
): Readonly<Record<Achievement, boolean>> {
  const { tasks } = state;
  return {
    // The sample player rested earlier this week.
    firstRest: true,
    sevenDays: readStreak(readToday(state)).days >= STREAK_GOAL_DAYS,
    ownTask: tasks.some(({ origin }) => origin === "person"),
    selfKnowledge: tasks.some(
      ({ attribute, firstAttribute, isAttributeChosen }) =>
        isAttributeChosen && attribute !== firstAttribute,
    ),
    nextLevel: readScore(tasks).level >= GOAL_LEVEL,
  };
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
