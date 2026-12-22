import { describe, expect, it } from "vitest";
import {
  continueLesson,
  COURSES,
  coursePercent,
  INITIAL_LESSONS,
  openAchievements,
  type SkillsState,
} from "./skills-state";

function continueTimes(state: SkillsState, times: number) {
  let current = state;
  for (let step = 0; step < times; step += 1)
    current = continueLesson(current, "photography");
  return current;
}

describe("skills state", () => {
  it("AC-10: the shelf starts with six courses from three platforms", () => {
    const percents = COURSES.map(({ id }) =>
      coursePercent(INITIAL_LESSONS, id),
    );

    expect(percents).toEqual([63, 95, 38, 20, 0, 100]);
    expect(new Set(COURSES.map(({ platform }) => platform)).size).toBe(3);
    expect(openAchievements(INITIAL_LESSONS)).toEqual(["firstCourse"]);
  });

  it("AC-10: one lesson takes the course at 95% to 100% and opens the second achievement", () => {
    const after = continueLesson(INITIAL_LESSONS, "english");

    expect(coursePercent(after, "english")).toBe(100);
    expect(openAchievements(after)).toEqual(["firstCourse", "twoOnTheShelf"]);
  });

  it("AC-10: a lesson moves only its own course", () => {
    const after = continueLesson(INITIAL_LESSONS, "react");

    expect(after).toEqual({
      ...INITIAL_LESSONS,
      react: INITIAL_LESSONS.react + 1,
    });
  });

  it("AC-10: starting the last course left opens the third achievement", () => {
    expect(openAchievements(continueTimes(INITIAL_LESSONS, 1))).toEqual([
      "firstCourse",
      "allStarted",
    ]);
  });

  it("AC-10: a course never goes above its total", () => {
    const after = continueTimes(INITIAL_LESSONS, 50);

    expect(coursePercent(after, "photography")).toBe(100);
    expect(continueLesson(after, "photography")).toBe(after);
  });
});
