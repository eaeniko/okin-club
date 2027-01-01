import { describe, expect, it } from "vitest";
import { START_PACE, takeRest, TODAY } from "./lit-mode";
import {
  createTasks,
  editTask,
  readTaskEntry,
  toggleTask,
  type LitTask,
} from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { readOkiLine } from "./oki-line";

const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
const oneLeft = toggleTask(tasks, "train");
const noneLeft = toggleTask(oneLeft, "bills");
const LIGHT_DAY = "A light day. Do only what you want to.";

function moveToTomorrow(list: readonly LitTask[], ...ids: readonly string[]) {
  return ids.reduce((moved, id) => {
    const task = moved.find((other) => other.id === id);
    if (!task) throw new Error(`No task ${id}`);
    return editTask(moved, id, { ...readTaskEntry(task), when: "tomorrow" });
  }, list);
}

const nothingDone = toggleTask(toggleTask(tasks, "read"), "run");
const freeToday = { ...START_PACE, freeDays: [TODAY] };

describe("readOkiLine", () => {
  it.each([
    {
      when: "several are left",
      state: { tasks, pace: START_PACE },
      line: "2 left. Which one is easiest? Start there.",
    },
    {
      when: "one is left",
      state: { tasks: oneLeft, pace: START_PACE },
      line: "Just one left. No rush.",
    },
    {
      when: "none is left",
      state: { tasks: noneLeft, pace: START_PACE },
      line: "All done!",
    },
    {
      when: "today is a rest",
      state: { tasks: noneLeft, pace: takeRest(START_PACE) },
      line: "Today is a rest day. I'm resting too.",
    },
    {
      when: "today is a rest and nothing was done",
      state: { tasks: nothingDone, pace: takeRest(START_PACE) },
      line: "Today is a rest day. I'm resting too.",
    },
    {
      when: "one of the two left went to tomorrow",
      state: { tasks: moveToTomorrow(tasks, "bills"), pace: START_PACE },
      line: "Just one left. No rush.",
    },
    {
      when: "what was left went to tomorrow, and the rest of the day is done",
      state: {
        tasks: moveToTomorrow(tasks, "bills", "train"),
        pace: START_PACE,
      },
      line: "All done!",
    },
    {
      when: "no task is for today",
      state: {
        tasks: moveToTomorrow(tasks, "read", "run", "bills", "train"),
        pace: START_PACE,
      },
      line: LIGHT_DAY,
    },
    {
      when: "the day is free and nothing was done",
      state: { tasks: nothingDone, pace: freeToday },
      line: LIGHT_DAY,
    },
    {
      when: "the day is free and some of it was done",
      state: { tasks, pace: freeToday },
      line: "2 left. Which one is easiest? Start there.",
    },
    {
      when: "the day is free and all of it was done",
      state: { tasks: noneLeft, pace: freeToday },
      line: "All done!",
    },
  ])(
    "spec 004, AC-9; spec 015, AC-23: what the Oki says when $when",
    ({ state, line }) => {
      expect(readOkiLine({ locale: "en", state })).toBe(line);
    },
  );
});
