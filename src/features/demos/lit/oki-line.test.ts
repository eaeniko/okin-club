import { describe, expect, it } from "vitest";
import { START_PACE, takeRest } from "./lit-mode";
import { createTasks, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { readOkiLine } from "./oki-line";

const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
const oneLeft = toggleTask(tasks, "train");
const noneLeft = toggleTask(oneLeft, "bills");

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
  ])("spec 004, AC-9: what the Oki says when $when", ({ state, line }) => {
    expect(readOkiLine({ locale: "en", state })).toBe(line);
  });
});
