import { percentOf } from "../percent-of";

export type CourseId =
  "react" | "english" | "databases" | "drawing" | "photography" | "typing";

export type Course = Readonly<{
  id: CourseId;
  platform: "A" | "B" | "C";
  lessons: number;
}>;

// In the order of the shelf.
export const COURSES: readonly Course[] = [
  { id: "react", platform: "A", lessons: 40 },
  { id: "english", platform: "B", lessons: 20 },
  { id: "databases", platform: "C", lessons: 24 },
  { id: "drawing", platform: "A", lessons: 30 },
  { id: "photography", platform: "B", lessons: 12 },
  { id: "typing", platform: "C", lessons: 16 },
];

// How many lessons of each course are done.
export type SkillsState = Readonly<Record<CourseId, number>>;

export const INITIAL_LESSONS: SkillsState = {
  react: 25,
  english: 19,
  databases: 9,
  drawing: 6,
  photography: 0,
  typing: 16,
};

export const ACHIEVEMENT_IDS = [
  "firstCourse",
  "twoOnTheShelf",
  "allStarted",
] as const;
export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

function countLessons(courseId: CourseId) {
  return COURSES.find(({ id }) => id === courseId)?.lessons ?? 0;
}

export function isFinished(state: SkillsState, courseId: CourseId) {
  return state[courseId] >= countLessons(courseId);
}

export function coursePercent(state: SkillsState, courseId: CourseId) {
  return Math.round(percentOf(state[courseId], countLessons(courseId)));
}

export function continueLesson(
  state: SkillsState,
  courseId: CourseId,
): SkillsState {
  if (isFinished(state, courseId)) return state;
  return { ...state, [courseId]: state[courseId] + 1 };
}

export function openAchievements(state: SkillsState): AchievementId[] {
  const finished = COURSES.filter(({ id }) => isFinished(state, id)).length;
  const isOpen: Record<AchievementId, boolean> = {
    firstCourse: finished >= 1,
    twoOnTheShelf: finished >= 2,
    allStarted: COURSES.every(({ id }) => state[id] > 0),
  };
  return ACHIEVEMENT_IDS.filter((id) => isOpen[id]);
}
