import { cleanText } from "../written-text";

export const TASK_MAX_LENGTH = 60;
export const SUBTASKS_MAX = 5;
export const REMINDER_TIMES = ["08:00", "12:00", "15:00", "19:00", "21:00"];

type TaskWhen = "today" | "tomorrow";
type TaskRepeat = "never" | "daily" | "weekly" | "monthly";
export type Subtask = Readonly<{ id: string; text: string; isDone: boolean }>;
export type TaskDetails = Readonly<{
  when: TaskWhen;
  // One of REMINDER_TIMES.
  reminder: string | null;
  repeat: TaskRepeat;
  subtasks: readonly Subtask[];
}>;

export const NO_DETAILS: TaskDetails = {
  when: "today",
  reminder: null,
  repeat: "never",
  subtasks: [],
};

let createdSubtasks = 0;

// Counted for as long as the page is open: the id of a subtask that was taken away never comes back in another.
export function createSubtask(): Subtask {
  createdSubtasks += 1;
  return {
    id: `subtask-${String(createdSubtasks)}`,
    text: "",
    isDone: false,
  };
}

const LINE_BREAKS = /[\n\r\u2028\u2029]+/g;

// The name of a task and of a subtask is one line.
export function cleanName(typed: string) {
  return cleanText(typed.replace(LINE_BREAKS, " "), TASK_MAX_LENGTH);
}

export function cleanSubtasks(subtasks: readonly Subtask[]) {
  return subtasks
    .map((subtask) => ({ ...subtask, text: cleanName(subtask.text) }))
    .filter(({ text }) => text !== "")
    .slice(0, SUBTASKS_MAX);
}

// Read from the task and never written on the subtask: undoing the task gives back what each one was.
export function isSubtaskDone(
  task: Readonly<{ isDone: boolean }>,
  subtask: Subtask,
) {
  return task.isDone || subtask.isDone;
}
