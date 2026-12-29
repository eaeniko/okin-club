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
  editTask,
  readScore,
  setAttribute,
  toggleTask,
  type LitTask,
  type TaskEntry,
} from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { NO_DETAILS } from "./task-details";

const TASKS = createTasks(
  {
    read: "Read ten pages",
    run: "Run 3 km",
    bills: "Pay the bill",
    train: "Go to the gym",
  },
  LIT_TEXTS.en.subtasks,
);
const START = { tasks: TASKS, pace: START_PACE };

function write(text: string, details: Partial<TaskEntry> = {}): TaskEntry {
  return { ...NO_DETAILS, text, attribute: null, ...details };
}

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
    const six = addTask(addTask(TASKS, write("Walk")), write("Study")).map(
      (task) => ({
        ...task,
        isDone: true,
      }),
    );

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
    expect(readToday(withTasks(addTask(finished.tasks, write("Walk"))))).toBe(
      "open",
    );
  });

  it("AC-10: a rest already used stays used", () => {
    expect(readToday({ ...finished, pace: takeRest(START_PACE) })).toBe("rest");
  });

  it("AC-11: a finished day gives 7 days in a row in Relaxed too", () => {
    const pace = chooseMode(START_PACE, "relaxed");

    expect(readAchievements({ ...finished, pace }).sevenDays).toBe(true);
  });

  it("spec 015, AC-14: with only tomorrow's task left open, today is done and the streak goes up", () => {
    const later = write("Walk", { when: "tomorrow" });
    const added = withTasks(addTask(finished.tasks, later));
    const almost = withTasks(toggleTask(TASKS, "train"));
    const bill = write("Pay the bill", { when: "tomorrow" });
    const postponed = withTasks(editTask(almost.tasks, "bills", bill));

    expect(readToday(added)).toBe("done");
    expect(readToday(almost)).toBe("open");
    expect(readToday(postponed)).toBe("done");
    expect(findNewAchievements(almost, postponed)).toEqual(["sevenDays"]);
  });

  it("spec 015, AC-14: with every task moved to tomorrow, today is open and earns nothing", () => {
    const later = write("Later", { when: "tomorrow" });
    const empty = withTasks(
      TASKS.reduce((tasks, { id }) => editTask(tasks, id, later), TASKS),
    );

    expect(readToday(empty)).toBe("open");
    expect(findNewAchievements(START, empty)).toEqual([]);
  });

  it("spec 015, AC-14: a new task for tomorrow changes no number of today", () => {
    const later = write("Walk", { when: "tomorrow" });
    const tasks = addTask(TASKS, later);

    expect(readToday(withTasks(tasks))).toBe("open");
    expect(readEnergy(tasks)).toBe(readEnergy(TASKS));
    expect(readQuestPages(tasks)).toBe(readQuestPages(TASKS));
    expect(readScore(tasks)).toEqual(readScore(TASKS));
  });

  it("spec 015, AC-14: a done task moved to tomorrow gives back its energy, its XP and its pages", () => {
    const later = write("Read ten pages", { when: "tomorrow" });
    const moved = editTask(TASKS, "read", later);

    expect(readEnergy(moved)).toBe(1);
    expect(readQuestPages(moved)).toBe(50);
    expect(readScore(moved)).toEqual(readScore(toggleTask(TASKS, "read")));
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
    const own = withTasks(addTask(TASKS, write("Walk")));
    const second = withTasks(addTask(own.tasks, write("Study")));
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

  it("spec 015, AC-13: only an attribute the person chose gives I know myself, not a new guess", () => {
    const renamed = withTasks(editTask(TASKS, "run", write("Study")));
    const chosen = withTasks(
      editTask(TASKS, "run", write("Run 3 km", { attribute: "focus" })),
    );
    const same = withTasks(
      editTask(TASKS, "run", write("Run 3 km", { attribute: "vigor" })),
    );

    expect(findNewAchievements(START, renamed)).toEqual([]);
    expect(findNewAchievements(START, chosen)).toEqual(["selfKnowledge"]);
    expect(findNewAchievements(START, same)).toEqual([]);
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
