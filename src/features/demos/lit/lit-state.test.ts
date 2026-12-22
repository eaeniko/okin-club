import { describe, expect, it } from "vitest";
import {
  addTask,
  changeAttribute,
  createTasks,
  readScore,
  toggleTask,
  type LitTask,
} from "./lit-state";

const TASKS = createTasks({
  read: "Read ten pages",
  run: "Run 3 km",
  bills: "Pay the bill",
  train: "Go to the gym",
});

const NEW_TASK = "Study English";

function lastAdded(tasks: readonly LitTask[]) {
  const [task] = tasks;
  if (!task) throw new Error("No task");
  return task;
}

describe("lit state", () => {
  it("AC-10: it starts with four tasks, two of them done, at level 4 with 60 XP", () => {
    expect(TASKS.map(({ isDone }) => isDone)).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(readScore(TASKS)).toMatchObject({ level: 4, xp: 60 });
  });

  it("AC-10: completing gives 20 XP to the task's attribute", () => {
    const before = readScore(TASKS);
    const after = readScore(toggleTask(TASKS, "train"));

    expect(after).toEqual({
      level: 4,
      xp: 80,
      attributes: {
        ...before.attributes,
        strength: { level: 1, xp: before.attributes.strength.xp + 20 },
      },
    });
  });

  it("AC-10: 100 XP make a level", () => {
    const after = toggleTask(toggleTask(TASKS, "train"), "bills");

    expect(readScore(after)).toMatchObject({ level: 5, xp: 0 });
  });

  it("AC-10: completing twice gives back the XP, the level and the attribute", () => {
    const almost = toggleTask(TASKS, "train");
    const levelUp = toggleTask(almost, "bills");

    expect(toggleTask(levelUp, "bills")).toEqual(almost);
    expect(readScore(toggleTask(levelUp, "bills"))).toEqual(readScore(almost));
    expect(toggleTask(toggleTask(TASKS, "read"), "read")).toEqual(TASKS);
  });

  it("AC-10: another attribute on a completed task takes its XP along", () => {
    const before = readScore(TASKS);
    const moved = changeAttribute(TASKS, "read");
    const after = readScore(moved);

    expect(moved.find(({ id }) => id === "read")?.attribute).toBe("vigor");
    expect(after.attributes.intelligence.xp).toBe(
      before.attributes.intelligence.xp - 20,
    );
    expect(after.attributes.vigor.xp).toBe(before.attributes.vigor.xp + 20);
    expect({ level: after.level, xp: after.xp }).toEqual({
      level: before.level,
      xp: before.xp,
    });
  });

  it("AC-10: four taps on the attribute go around and come back", () => {
    let tasks = TASKS;
    for (let tap = 0; tap < 4; tap += 1) tasks = changeAttribute(tasks, "run");

    expect(tasks).toEqual(TASKS);
  });

  it("AC-10: a new task comes first, open, with its guessed attribute and its own id", () => {
    const one = addTask(TASKS, NEW_TASK);
    const two = addTask(one, NEW_TASK);

    expect(lastAdded(one)).toMatchObject({
      text: NEW_TASK,
      attribute: "intelligence",
      isDone: false,
    });
    expect(new Set(two.map(({ id }) => id)).size).toBe(6);
    expect(readScore(two)).toEqual(readScore(TASKS));
  });

  it.each(["", "   ", "\t\n"])("AC-10: %j adds nothing", (text) => {
    expect(addTask(TASKS, text)).toBe(TASKS);
  });

  it("AC-10: a text has at most 60 characters", () => {
    expect(lastAdded(addTask(TASKS, "x".repeat(80))).text).toHaveLength(60);
  });

  it.each(["<b>oi</b>", "🎮"])("AC-10: %j stays as typed", (text) => {
    expect(lastAdded(addTask(TASKS, ` ${text} `)).text).toBe(text);
  });
});
