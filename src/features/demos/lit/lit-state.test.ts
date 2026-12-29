import { describe, expect, it } from "vitest";
import { ATTRIBUTES, type Attribute } from "./guess-attribute";
import {
  addAssistantTasks,
  addTask,
  createTasks,
  editTask,
  hasAssistantTasks,
  readScore,
  readTaskEntry,
  toggleSubtask,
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

const NEW_TASK = "Study English";
const RUN = "Run 3 km";
const SUGGESTED = ["Buy fruit", NEW_TASK];

function write(text: string, details: Partial<TaskEntry> = {}): TaskEntry {
  return { ...NO_DETAILS, text, attribute: null, ...details };
}

function lastAdded(tasks: readonly LitTask[]) {
  const [task] = tasks;
  if (!task) throw new Error("No task");
  return task;
}

function findTask(tasks: readonly LitTask[], taskId: string) {
  const task = tasks.find(({ id }) => id === taskId);
  if (!task) throw new Error(`No ${taskId}`);
  return task;
}

// The words stay, and the person chooses the attribute.
function choose(
  tasks: readonly LitTask[],
  taskId: string,
  attribute: Attribute,
) {
  const entry = readTaskEntry(findTask(tasks, taskId));
  return editTask(tasks, taskId, { ...entry, attribute });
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
    const moved = choose(TASKS, "read", "vigor");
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
      const once = choose(TASKS, "run", attribute);

      expect(once).toEqual(
        TASKS.map((task) =>
          task.id === "run"
            ? { ...task, attribute, isAttributeChosen: true }
            : task,
        ),
      );
      expect(choose(once, "run", attribute)).toEqual(once);
      expect(readScore(choose(once, "run", "vigor"))).toEqual(readScore(TASKS));
    },
  );

  it("AC-10: a new task comes first, open, with its guessed attribute and its own id", () => {
    const one = addTask(TASKS, write(NEW_TASK));
    const two = addTask(one, write(NEW_TASK));

    expect(lastAdded(one)).toMatchObject({
      text: NEW_TASK,
      attribute: "intelligence",
      isDone: false,
    });
    expect(new Set(two.map(({ id }) => id)).size).toBe(6);
    expect(readScore(two)).toEqual(readScore(TASKS));
  });

  it.each(["", "   ", "\t\n"])("AC-10: %j adds nothing", (text) => {
    expect(addTask(TASKS, write(text))).toBe(TASKS);
  });

  it("AC-10: a text has at most 60 characters", () => {
    expect(lastAdded(addTask(TASKS, write("x".repeat(80)))).text).toHaveLength(
      60,
    );
  });

  it.each(["<b>oi</b>", "🎮"])("AC-10: %j stays as typed", (text) => {
    expect(lastAdded(addTask(TASKS, write(` ${text} `))).text).toBe(text);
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
    const worked = choose(toggleTask(once, id), id, "focus");

    expect(hasAssistantTasks(TASKS)).toBe(false);
    expect(hasAssistantTasks(once)).toBe(true);
    expect(addAssistantTasks(once, SUGGESTED)).toBe(once);
    expect(addAssistantTasks(worked, SUGGESTED)).toBe(worked);
  });

  it("spec 004, AC-8: the same words typed by the person do not count as the assistant's", () => {
    const typed = addTask(TASKS, write("Buy fruit"));

    expect(hasAssistantTasks(typed)).toBe(false);
    expect(addAssistantTasks(typed, ["Buy fruit"])).toHaveLength(6);
  });
});

describe("the words of a task", () => {
  it.each(["a\nb", "a\r\nb", "a\rb", "a\u2028b"])(
    "spec 015: %j becomes one line, new or edited",
    (text) => {
      expect(lastAdded(addTask(TASKS, write(text))).text).toBe("a b");
      expect(findTask(editTask(TASKS, "run", write(text)), "run").text).toBe(
        "a b",
      );
    },
  );

  it("spec 015: the cut at 60 never splits an emoji, new or edited", () => {
    const letters = "a".repeat(57);
    const typed = write(`${letters}👨‍👩‍👧`);

    expect(lastAdded(addTask(TASKS, typed)).text).toBe(letters);
    expect(findTask(editTask(TASKS, "run", typed), "run").text).toBe(letters);
  });
});

describe("a task with its details", () => {
  const details = {
    when: "tomorrow",
    reminder: "08:00",
    repeat: "weekly",
    subtasks: [{ id: "shoes", text: "Find the shoes", isDone: false }],
  } as const;

  it("spec 015, AC-12: a new one keeps them, and says if the person chose the attribute", () => {
    const guessed = lastAdded(addTask(TASKS, write("Walk", details)));
    const chosen = lastAdded(
      addTask(TASKS, write("Walk", { attribute: "focus" })),
    );

    expect(guessed).toMatchObject({
      ...details,
      attribute: "vigor",
      isAttributeChosen: false,
    });
    expect(chosen).toMatchObject({
      attribute: "focus",
      isAttributeChosen: true,
    });
  });

  it("spec 015, AC-13: an edited one keeps its place, its id and its state, and the others do not change", () => {
    const entry = write("Run 5 km", { reminder: "08:00", repeat: "weekly" });
    const edited = editTask(TASKS, "run", entry);

    expect(edited).toEqual(
      TASKS.map((task) =>
        task.id === "run"
          ? {
              ...task,
              text: "Run 5 km",
              reminder: "08:00",
              repeat: "weekly",
            }
          : task,
      ),
    );
  });

  it("spec 015, AC-13: an automatic attribute is guessed again from the new words, a chosen one stays", () => {
    const automatic = editTask(TASKS, "run", write(NEW_TASK));
    const chosen = editTask(
      TASKS,
      "run",
      write(NEW_TASK, { attribute: "strength" }),
    );
    const automaticAgain = editTask(chosen, "run", write(NEW_TASK));

    expect(findTask(automatic, "run")).toMatchObject({
      attribute: "intelligence",
      isAttributeChosen: false,
    });
    expect(findTask(chosen, "run")).toMatchObject({
      attribute: "strength",
      isAttributeChosen: true,
    });
    expect(automaticAgain).toEqual(automatic);
  });

  it.each(["", "  \n "])(
    "spec 015: %j as the new name changes nothing",
    (text) => {
      expect(editTask(TASKS, "run", write(text))).toBe(TASKS);
    },
  );

  it("spec 015, AC-13: it is written as it is, with no attribute while it is automatic, and saving that changes nothing", () => {
    const gym = findTask(TASKS, "train");
    const chosen = choose(TASKS, "train", "strength");

    expect(readTaskEntry(gym)).toEqual({
      ...NO_DETAILS,
      text: gym.text,
      attribute: null,
      subtasks: gym.subtasks,
    });
    expect(readTaskEntry(findTask(chosen, "train")).attribute).toBe("strength");
    expect(editTask(TASKS, "train", readTaskEntry(gym))).toEqual(TASKS);
  });

  it("spec 015, AC-15: an entry left half written does not take back a subtask that was done since", () => {
    const entry = readTaskEntry(findTask(TASKS, "train"));
    const later = toggleSubtask(TASKS, "train", "weights");

    const saved = editTask(later, "train", {
      ...entry,
      subtasks: [
        ...entry.subtasks,
        { id: "drink", text: "Drink water", isDone: false },
      ],
    });

    expect(
      findTask(saved, "train").subtasks.map(({ isDone }) => isDone),
    ).toEqual([true, true, false, false]);
  });

  it("spec 015, AC-14: a done task moved to tomorrow opens again, and stays open back in today", () => {
    const later = editTask(TASKS, "run", write(RUN, { when: "tomorrow" }));
    const back = editTask(later, "run", write(RUN));

    expect(findTask(later, "run")).toMatchObject({
      when: "tomorrow",
      isDone: false,
    });
    expect(findTask(back, "run")).toMatchObject({
      when: "today",
      isDone: false,
    });
  });

  it("spec 015, AC-14: a task of tomorrow cannot be finished today", () => {
    const later = addTask(TASKS, write("Walk", { when: "tomorrow" }));

    expect(toggleTask(later, lastAdded(later).id)).toEqual(later);
  });
});
