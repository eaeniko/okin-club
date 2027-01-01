import { describe, expect, it } from "vitest";
import {
  addTask,
  createTasks,
  editTask,
  readReminders,
  readScore,
  readTodayTasks,
  toggleSubtask,
  toggleTask,
  type LitTask,
  type TaskEntry,
} from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import {
  createSubtask,
  isSubtaskDone,
  NO_DETAILS,
  REMINDER_TIMES,
  SUBTASKS_MAX,
} from "./task-details";

const TASKS = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
const WALK: TaskEntry = { ...NO_DETAILS, text: "Walk", attribute: null };

function findTask(tasks: readonly LitTask[], taskId: string) {
  const task = tasks.find(({ id }) => id === taskId);
  if (!task) throw new Error(`No ${taskId}`);
  return task;
}

function readBoxes(tasks: readonly LitTask[], taskId = "train") {
  const task = findTask(tasks, taskId);
  return task.subtasks.map((subtask) => isSubtaskDone(task, subtask));
}

function createSubtasks(...texts: readonly string[]) {
  return texts.map((text, index) => ({
    id: `step-${String(index)}`,
    text,
    isDone: false,
  }));
}

describe("the samples", () => {
  it.each([
    { locale: "en", steps: ["Warm up", "Weights", "Stretch"] },
    { locale: "pt", steps: ["Aquecer", "Pesos", "Alongar"] },
  ] as const)(
    "spec 015, AC-14, AC-15: in $locale the bill has a reminder, and the gym three subtasks, one done",
    ({ locale, steps }) => {
      const tasks = createTasks(
        LIT_TEXTS[locale].tasks,
        LIT_TEXTS[locale].subtasks,
      );

      expect(
        tasks.map(({ id, when, reminder, repeat }) => [
          id,
          when,
          reminder,
          repeat,
        ]),
      ).toEqual([
        ["read", "today", null, "never"],
        ["run", "today", null, "never"],
        ["bills", "today", "19:00", "never"],
        ["train", "today", null, "never"],
      ]);
      expect(REMINDER_TIMES).toContain(findTask(tasks, "bills").reminder);
      expect(tasks.map(({ subtasks }) => subtasks.length)).toEqual([
        0, 0, 0, 3,
      ]);
      expect(findTask(tasks, "train").subtasks.map(({ text }) => text)).toEqual(
        steps,
      );
      expect(readBoxes(tasks)).toEqual([true, false, false]);
    },
  );
});

describe("the subtasks", () => {
  it("spec 015, AC-15: a task done shows them all done; undone, each one goes back to how it was", () => {
    const done = toggleTask(TASKS, "train");

    expect(readBoxes(done)).toEqual([true, true, true]);
    expect(readBoxes(toggleTask(done, "train"))).toEqual([true, false, false]);
  });

  it("spec 015, AC-15: all three done leave the task open, and give no XP", () => {
    const [, weights, stretch] = findTask(TASKS, "train").subtasks;
    if (!weights || !stretch) throw new Error("No subtasks");
    const all = toggleSubtask(
      toggleSubtask(TASKS, "train", weights.id),
      "train",
      stretch.id,
    );

    expect(readBoxes(all)).toEqual([true, true, true]);
    expect(findTask(all, "train").isDone).toBe(false);
    expect(readScore(all)).toEqual(readScore(TASKS));
    expect(readBoxes(toggleSubtask(all, "train", stretch.id))).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("spec 015, AC-15: a press on one of a task done changes nothing under it", () => {
    const done = toggleTask(TASKS, "train");
    const [warmUp] = findTask(done, "train").subtasks;
    if (!warmUp) throw new Error("No subtasks");

    expect(toggleSubtask(done, "train", warmUp.id)).toEqual(done);
  });

  it("spec 015, AC-12: a sixth one and an empty one are refused, in a new task and in an edited one", () => {
    const typed = ["one", "  ", "two", "three", "four", "five", "six"];
    const entry = { ...WALK, subtasks: createSubtasks(...typed) };
    const kept = ["one", "two", "three", "four", "five"];
    const [added] = addTask(TASKS, entry);
    const edited = findTask(editTask(TASKS, "run", entry), "run");

    expect(kept).toHaveLength(SUBTASKS_MAX);
    expect(added?.subtasks.map(({ text }) => text)).toEqual(kept);
    expect(edited.subtasks.map(({ text }) => text)).toEqual(kept);
  });

  it("spec 015, AC-12: one is a single line, cut as the name of a task", () => {
    const subtasks = createSubtasks("warm\nup", `${"a".repeat(59)}👍`);
    const [added] = addTask(TASKS, { ...WALK, subtasks });

    expect(added?.subtasks.map(({ text }) => text)).toEqual([
      "warm up",
      "a".repeat(59),
    ]);
  });
});

describe("the tasks of today", () => {
  it("spec 015, AC-14: a task of tomorrow is not one of them", () => {
    const tasks = addTask(TASKS, { ...WALK, when: "tomorrow" });

    expect(tasks).toHaveLength(5);
    expect(readTodayTasks(tasks)).toEqual(TASKS);
    expect(readTodayTasks(addTask(TASKS, WALK))).toHaveLength(5);
  });
});

describe("the reminders", () => {
  it("spec 015, AC-21: the tasks of today, not done, by time", () => {
    const morning = { ...WALK, text: "Early", reminder: "08:00" };
    const night = { ...WALK, text: "Late", reminder: "21:00" };
    const tomorrow = { ...morning, when: "tomorrow" } as const;
    const tasks = [night, tomorrow, morning].reduce<readonly LitTask[]>(
      (list, entry) => addTask(list, entry),
      TASKS,
    );

    expect(readReminders(tasks).map(({ text }) => text)).toEqual([
      "Early",
      "Pay the electricity bill",
      "Late",
    ]);
    expect(readReminders(toggleTask(TASKS, "bills"))).toEqual([]);
  });
});

it("spec 015, AC-12: a new subtask is empty, open, and never has the id of another", () => {
  const first = createSubtask();
  const second = createSubtask();

  expect(first).toMatchObject({ text: "", isDone: false });
  expect(second.id).not.toBe(first.id);
  const sampleIds = TASKS.flatMap(({ subtasks }) => subtasks).map(
    ({ id }) => id,
  );
  expect(sampleIds).not.toContain(first.id);
});
