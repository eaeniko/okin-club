import { describe, expect, it } from "vitest";
import { chooseMode, START_PACE, takeRest } from "./lit-mode";
import {
  findNewAchievements,
  readAchievements,
  readEnergy,
  readQuestPages,
  readToday,
} from "./lit-progress";
import {
  addAssistantTasks,
  addTask,
  createTasks,
  setAttribute,
  toggleTask,
  type LitTask,
} from "./lit-state";

const TASKS = createTasks({
  read: "Read ten pages",
  run: "Run 3 km",
  bills: "Pay the bill",
  train: "Go to the gym",
});
const START = { tasks: TASKS, pace: START_PACE };

function withTasks(tasks: readonly LitTask[]) {
  return { ...START, tasks };
}

describe("weekly quest", () => {
  it("AC-7: it starts at 60 pages, the reading task counted; undoing it takes 10 and finishing it gives them back", () => {
    const reopened = toggleTask(TASKS, "read");

    expect(readQuestPages(TASKS)).toBe(60);
    expect(readQuestPages(reopened)).toBe(50);
    expect(readQuestPages(toggleTask(reopened, "read"))).toBe(60);
  });

  it("AC-7: no other task has pages, and another attribute does not change them", () => {
    expect(readQuestPages(toggleTask(TASKS, "train"))).toBe(60);
    expect(readQuestPages(setAttribute(TASKS, "read", "focus"))).toBe(60);
  });
});

describe("energy", () => {
  it("AC-7: one per finished task, and back down on undo", () => {
    const trained = toggleTask(TASKS, "train");

    expect(readEnergy(TASKS)).toBe(2);
    expect(readEnergy(trained)).toBe(3);
    expect(readEnergy(toggleTask(trained, "train"))).toBe(2);
  });

  it("AC-7: it goes from 0 to 5 and never over", () => {
    const open = TASKS.map((task) => ({ ...task, isDone: false }));
    const six = addTask(addTask(TASKS, "Walk"), "Study").map((task) => ({
      ...task,
      isDone: true,
    }));

    expect(readEnergy(open)).toBe(0);
    expect(readEnergy(six)).toBe(5);
    expect(readEnergy(toggleTask(toggleTask(six, "read"), "run"))).toBe(4);
  });
});

describe("today", () => {
  const finished = withTasks(toggleTask(toggleTask(TASKS, "train"), "bills"));

  it("AC-10: every task finished ends the day; a task undone or a new one opens it again", () => {
    expect(readToday(START)).toBe("open");
    expect(readToday(finished)).toBe("done");
    expect(readToday(withTasks(toggleTask(finished.tasks, "run")))).toBe(
      "open",
    );
    expect(readToday(withTasks(addTask(finished.tasks, "Walk")))).toBe("open");
  });

  it("AC-10: a rest already used stays used", () => {
    expect(readToday({ ...finished, pace: takeRest(START_PACE) })).toBe("rest");
  });

  it("AC-11: a finished day gives 7 days in a row in Relaxed too", () => {
    const pace = chooseMode(START_PACE, "relaxed");

    expect(readAchievements({ ...finished, pace }).sevenDays).toBe(true);
  });
});

describe("achievements", () => {
  it("AC-11: only the first rest is earned at the start", () => {
    expect(readAchievements(START)).toEqual({
      firstRest: true,
      sevenDays: false,
      ownTask: false,
      selfKnowledge: false,
      nextLevel: false,
    });
  });

  it("AC-11: a rest today gives 7 days in a row, once, and Relaxed keeps it", () => {
    const rested = { ...START, pace: takeRest(START_PACE) };
    const again = { ...START, pace: takeRest(rested.pace) };
    const relaxed = { ...START, pace: chooseMode(rested.pace, "relaxed") };

    expect(findNewAchievements(START, rested)).toEqual(["sevenDays"]);
    expect(findNewAchievements(rested, again)).toEqual([]);
    expect(readAchievements(relaxed).sevenDays).toBe(true);
  });

  it("AC-11: a task of your own gives its achievement once; the assistant's tasks do not", () => {
    const own = withTasks(addTask(TASKS, "Walk"));
    const second = withTasks(addTask(own.tasks, "Study"));
    const suggested = withTasks(addAssistantTasks(TASKS, ["Buy fruit"]));

    expect(findNewAchievements(START, own)).toEqual(["ownTask"]);
    expect(findNewAchievements(own, second)).toEqual([]);
    expect(findNewAchievements(START, suggested)).toEqual([]);
  });

  it("AC-11: another attribute gives I know myself, and putting it back takes it", () => {
    const changed = withTasks(setAttribute(TASKS, "run", "focus"));
    const same = withTasks(setAttribute(TASKS, "run", "vigor"));
    const undone = withTasks(setAttribute(changed.tasks, "run", "vigor"));

    expect(findNewAchievements(START, changed)).toEqual(["selfKnowledge"]);
    expect(findNewAchievements(START, same)).toEqual([]);
    expect(readAchievements(undone)).toEqual(readAchievements(START));
  });

  it("AC-11: the next level gives its achievement, and undoing the task takes both back", () => {
    const almost = withTasks(toggleTask(TASKS, "train"));
    const levelUp = withTasks(toggleTask(almost.tasks, "bills"));
    const undone = withTasks(toggleTask(levelUp.tasks, "bills"));

    expect(findNewAchievements(START, almost)).toEqual([]);
    expect(findNewAchievements(almost, levelUp)).toEqual([
      "sevenDays",
      "nextLevel",
    ]);
    expect(findNewAchievements(levelUp, undone)).toEqual([]);
    expect(readAchievements(undone).nextLevel).toBe(false);
  });
});
