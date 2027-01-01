import { describe, expect, it } from "vitest";
import {
  acceptOffer,
  askPhrase,
  findFirstTask,
  INTERNET_REMINDER,
  PHRASES,
  type Talk,
} from "./assistant-replies";
import {
  addTask,
  createTasks,
  editTask,
  readTaskEntry,
  toggleTask,
  type LitTask,
  type TaskEntry,
} from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { NO_DETAILS, REMINDER_TIMES } from "./task-details";

const TASKS = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
const BILL = "Pay the electricity bill";
const GYM = "Go to the gym";

function add(
  tasks: readonly LitTask[],
  text: string,
  details: Partial<TaskEntry> = {},
) {
  return addTask(tasks, { ...NO_DETAILS, text, attribute: null, ...details });
}
const readFirst = (tasks: readonly LitTask[]) => findFirstTask(tasks)?.text;

describe("spec 015, AC-20a: what to do first", () => {
  it("is the open task of today with the earliest reminder, wherever it is in the list", () => {
    const early = add(TASKS, "Walk", { reminder: "08:00" });
    const later = add(early, "Call Ana", { reminder: "21:00" });

    expect(readFirst(TASKS)).toBe(BILL);
    expect(readFirst(add(later, "No reminder"))).toBe("Walk");
  });

  it("without a reminder left, is the first open one of the list", () => {
    const paid = toggleTask(TASKS, "bills");

    expect(readFirst(paid)).toBe(GYM);
    expect(readFirst(add(paid, "Draw"))).toBe("Draw");
  });

  it("is nothing when all is done, or when only a task of tomorrow is left", () => {
    const done = toggleTask(toggleTask(TASKS, "bills"), "train");
    const tomorrow = add(done, "Walk", { when: "tomorrow", reminder: "08:00" });

    expect(findFirstTask(done)).toBeUndefined();
    expect(findFirstTask(tomorrow)).toBeUndefined();
  });
});

describe("spec 015, AC-20a: the conversation", () => {
  it("keeps the phrases in the order they were pressed, with no offer accepted yet", () => {
    const one = askPhrase([], "first", TASKS);
    const two = askPhrase(one, "errands", TASKS);

    expect(two.map(({ phrase }) => phrase)).toEqual(["first", "errands"]);
    expect(two.every(({ isAdded }) => !isAdded)).toBe(true);
  });

  it("an answer keeps the task it named, even when that task is finished or gets another name", () => {
    const talk = askPhrase([], "first", TASKS);
    const bill = TASKS.find(({ id }) => id === "bills");
    if (!bill) throw new Error("No bill");

    const renamed = editTask(TASKS, "bills", {
      ...readTaskEntry(bill),
      text: "Another name",
    });
    const later = askPhrase(talk, "errands", toggleTask(renamed, "bills"));

    expect(later[0]?.firstTask).toMatchObject({ text: BILL, isDone: false });
  });

  it("an offer is accepted alone: the other one still waits", () => {
    const talk = PHRASES.reduce<Talk>(
      (before, phrase) => askPhrase(before, phrase, TASKS),
      [],
    );

    expect(
      acceptOffer(talk, "internet").map(({ phrase, isAdded }) => [
        phrase,
        isAdded,
      ]),
    ).toEqual([
      ["errands", false],
      ["internet", true],
      ["first", false],
    ]);
  });

  it("the reminder of the internet is one that the panel of a task has too", () => {
    expect(REMINDER_TIMES).toContain(INTERNET_REMINDER);
  });
});
