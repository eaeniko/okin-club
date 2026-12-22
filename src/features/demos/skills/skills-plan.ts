import {
  COURSES,
  isFinished,
  type Course,
  type CourseId,
  type SkillsState,
} from "./skills-state";

export const WEEK_GOAL = 8;
export const INITIAL_WEEK = 5;
export const FIRST_COURSE: CourseId = "react";

export function lessonsLeft(state: SkillsState, { id, lessons }: Course) {
  return lessons - state[id];
}

// The started course closest to its end; one not started yet only when no other is left. A rule, not an AI.
export function suggestCourse(
  state: SkillsState,
  shown?: CourseId,
): Course | undefined {
  const open = COURSES.filter(
    ({ id }) => id !== shown && !isFinished(state, id),
  );
  const started = open.filter(({ id }) => state[id] > 0);
  const [first] = (started.length > 0 ? started : open).toSorted(
    (one, other) => lessonsLeft(state, one) - lessonsLeft(state, other),
  );
  return first;
}

export function currentCourse(
  state: SkillsState,
  last: CourseId,
): Course | undefined {
  return isFinished(state, last)
    ? suggestCourse(state)
    : COURSES.find(({ id }) => id === last);
}

// True only at the lesson that completes the goal: it is celebrated once.
export function hasReachedGoal(week: number) {
  return week === WEEK_GOAL;
}

const LESSONS_PER_LEVEL = 10;
export function skillLevel(lessons: number) {
  return lessons === 0 ? 0 : 1 + Math.floor(lessons / LESSONS_PER_LEVEL);
}

export const SKILL_BRANCHES = [
  { id: "code", courses: ["react", "databases"] },
  { id: "create", courses: ["drawing", "photography"] },
  { id: "communicate", courses: ["english", "typing"] },
] as const satisfies { id: string; courses: CourseId[] }[];
export type BranchId = (typeof SKILL_BRANCHES)[number]["id"];
