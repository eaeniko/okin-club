import { describe, expect, it } from "vitest";
import { ATTRIBUTES } from "./guess-attribute";
import {
  addAssistantTasks,
  addTask,
  createTasks,
  hasAssistantTasks,
  readScore,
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

const NEW_TASK = "Study English";
const SUGGESTED = ["Buy fruit", NEW_TASK];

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
    const moved = setAttribute(TASKS, "read", "vigor");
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

  it.each(ATTRIBUTES)(
    "spec 004, AC-6: a task takes the attribute %s at once, the others keep theirs, and a repeated press changes nothing more",
    (attribute) => {
      const once = setAttribute(TASKS, "run", attribute);

      expect(once).toEqual(
        TASKS.map((task) =>
          task.id === "run" ? { ...task, attribute } : task,
        ),
      );
      expect(setAttribute(once, "run", attribute)).toEqual(once);
      expect(setAttribute(once, "run", "vigor")).toEqual(TASKS);
    },
  );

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

  it.each([
    { texts: SUGGESTED },
    { texts: ["Comprar fruta", "Estudar inglês"] },
  ])(
    "spec 004, AC-8: the assistant's $texts come first, in its order, open and guessed",
    ({ texts }) => {
      const added = addAssistantTasks(TASKS, texts);

      expect(
        added.slice(0, 2).map(({ text, attribute, isDone }) => ({
          text,
          attribute,
          isDone,
        })),
      ).toEqual([
        { text: texts[0], attribute: "vigor", isDone: false },
        { text: texts[1], attribute: "intelligence", isDone: false },
      ]);
      expect(added.slice(2)).toEqual(TASKS);
      expect(new Set(added.map(({ id }) => id)).size).toBe(6);
    },
  );

  it("spec 004, AC-8: the assistant's tasks enter once, even after they are done or corrected", () => {
    const once = addAssistantTasks(TASKS, SUGGESTED);
    const { id } = lastAdded(once);
    const worked = setAttribute(toggleTask(once, id), id, "focus");

    expect(hasAssistantTasks(TASKS)).toBe(false);
    expect(hasAssistantTasks(once)).toBe(true);
    expect(addAssistantTasks(once, SUGGESTED)).toBe(once);
    expect(addAssistantTasks(worked, SUGGESTED)).toBe(worked);
  });

  it("spec 004, AC-8: the same words typed by the person do not count as the assistant's", () => {
    const typed = addTask(TASKS, "Buy fruit");

    expect(hasAssistantTasks(typed)).toBe(false);
    expect(addAssistantTasks(typed, ["Buy fruit"])).toHaveLength(6);
  });
});
