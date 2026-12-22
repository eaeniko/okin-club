import { describe, expect, it } from "vitest";
import {
  currentCourse,
  hasReachedGoal,
  skillLevel,
  suggestCourse,
  WEEK_GOAL,
} from "./skills-plan";
import { COURSES, INITIAL_LESSONS, type SkillsState } from "./skills-state";

const ALL_DONE = Object.fromEntries(
  COURSES.map(({ id, lessons }) => [id, lessons]),
) as SkillsState;

describe("currentCourse", () => {
  it("spec 003, AC-14: is the last course opened", () => {
    expect(currentCourse(INITIAL_LESSONS, "react")?.id).toBe("react");
    expect(currentCourse(INITIAL_LESSONS, "drawing")?.id).toBe("drawing");
  });

  it("AC-14: when that one is finished, it is the one closest to its end", () => {
    expect(currentCourse(INITIAL_LESSONS, "typing")?.id).toBe("english");
  });

  it("AC-14: is nothing when every course is finished", () => {
    expect(currentCourse(ALL_DONE, "react")).toBeUndefined();
  });
});

describe("suggestCourse", () => {
  it("spec 003, AC-15: is the started course with the fewest lessons left", () => {
    expect(suggestCourse(INITIAL_LESSONS, "react")?.id).toBe("english");
  });

  it("AC-15: is never the course of the card above", () => {
    expect(suggestCourse(INITIAL_LESSONS, "english")?.id).toBe("react");
  });

  it("AC-15: is a course not started yet only when no other is left", () => {
    const state = { ...ALL_DONE, react: 25, photography: 0 };
    expect(suggestCourse(state, "react")?.id).toBe("photography");
  });

  it("AC-15: is nothing when no other course is left", () => {
    expect(suggestCourse(ALL_DONE, "react")).toBeUndefined();
  });
});

describe("hasReachedGoal", () => {
  it("spec 003, AC-16: is true only at the lesson that completes the goal", () => {
    expect(hasReachedGoal(WEEK_GOAL - 1)).toBe(false);
    expect(hasReachedGoal(WEEK_GOAL)).toBe(true);
    expect(hasReachedGoal(WEEK_GOAL + 1)).toBe(false);
  });
});

describe("skillLevel", () => {
  it.each([
    [0, 0],
    [1, 1],
    [9, 1],
    [10, 2],
    [25, 3],
    [40, 5],
  ])("spec 003, AC-17: %i lessons give the level %i", (lessons, level) => {
    expect(skillLevel(lessons)).toBe(level);
  });
});
