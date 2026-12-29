import { ATTRIBUTES, guessAttribute, type Attribute } from "./guess-attribute";
import {
  cleanName,
  cleanSubtasks,
  NO_DETAILS,
  type Subtask,
  type TaskDetails,
} from "./task-details";

export const TASK_XP = 20;
export const LEVEL_XP = 100;

const SAMPLE_TASKS = [
  { id: "read", attribute: "intelligence", isDone: true },
  { id: "run", attribute: "vigor", isDone: true },
  { id: "bills", attribute: "focus", isDone: false },
  { id: "train", attribute: "strength", isDone: false },
] as const;
export type SampleTaskId = (typeof SAMPLE_TASKS)[number]["id"];

const SAMPLE_REMINDER = { taskId: "bills", time: "19:00" } as const;
const SAMPLE_SUBTASKS_OWNER: SampleTaskId = "train";
const SAMPLE_SUBTASKS = [
  { id: "warmUp", isDone: true },
  { id: "weights", isDone: false },
  { id: "stretch", isDone: false },
] as const;
export type SampleSubtaskId = (typeof SAMPLE_SUBTASKS)[number]["id"];

// What the sample player had before the tasks on the screen.
const EARLIER_XP: Record<Attribute, number> = {
  strength: 40,
  intelligence: 140,
  vigor: 120,
  focus: 20,
};

type TaskOrigin = "sample" | "person" | "assistant";
export type LitTask = TaskDetails &
  Readonly<{
    id: string;
    text: string;
    attribute: Attribute;
    // The one it entered the list with: another one, chosen by the person, is a correction.
    firstAttribute: Attribute;
    isAttributeChosen: boolean;
    origin: TaskOrigin;
    // Never true for a task of tomorrow, so what counts the done ones counts only today.
    isDone: boolean;
  }>;
// What the person writes about a task. With no attribute, its words choose it.
export type TaskEntry = TaskDetails &
  Readonly<{ text: string; attribute: Attribute | null }>;
export type Score = Readonly<{ level: number; xp: number }>;

export function createTasks(
  texts: Readonly<Record<SampleTaskId, string>>,
  subtaskTexts: Readonly<Record<SampleSubtaskId, string>>,
): readonly LitTask[] {
  const subtasks: readonly Subtask[] = SAMPLE_SUBTASKS.map((subtask) => ({
    ...subtask,
    text: subtaskTexts[subtask.id],
  }));
  return SAMPLE_TASKS.map((task) => ({
    ...NO_DETAILS,
    ...task,
    text: texts[task.id],
    firstAttribute: task.attribute,
    isAttributeChosen: false,
    origin: "sample",
    reminder: task.id === SAMPLE_REMINDER.taskId ? SAMPLE_REMINDER.time : null,
    subtasks: task.id === SAMPLE_SUBTASKS_OWNER ? subtasks : [],
  }));
}

function readEntry(entry: TaskEntry) {
  const text = cleanName(entry.text);
  return {
    ...entry,
    text,
    subtasks: cleanSubtasks(entry.subtasks),
    attribute: entry.attribute ?? guessAttribute(text),
    isAttributeChosen: entry.attribute !== null,
  };
}

export function addTask(
  tasks: readonly LitTask[],
  entry: TaskEntry,
  origin: TaskOrigin = "person",
): readonly LitTask[] {
  const written = readEntry(entry);
  if (written.text === "") return tasks;
  const task: LitTask = {
    // No task ever leaves the list, so its size never repeats.
    id: `task-${String(tasks.length)}`,
    ...written,
    firstAttribute: written.attribute,
    origin,
    isDone: false,
  };
  return [task, ...tasks];
}

export function hasAssistantTasks(tasks: readonly LitTask[]) {
  return tasks.some(({ origin }) => origin === "assistant");
}

// Once only: no task ever leaves the list, so the ones already in it say that they were added.
export function addAssistantTasks(
  tasks: readonly LitTask[],
  texts: readonly string[],
) {
  if (hasAssistantTasks(tasks)) return tasks;
  // Each new task goes first, so the last one enters before the others.
  return texts.reduceRight(
    (list, text) =>
      addTask(list, { ...NO_DETAILS, text, attribute: null }, "assistant"),
    tasks,
  );
}

function changeTask(
  tasks: readonly LitTask[],
  taskId: string,
  change: (task: LitTask) => LitTask,
) {
  return tasks.map((task) => (task.id === taskId ? change(task) : task));
}

// A task as the person would write it again: an automatic attribute stays automatic.
export function readTaskEntry({
  text,
  when,
  reminder,
  repeat,
  subtasks,
  attribute,
  isAttributeChosen,
}: LitTask): TaskEntry {
  return {
    text,
    when,
    reminder,
    repeat,
    subtasks,
    attribute: isAttributeChosen ? attribute : null,
  };
}

export function editTask(
  tasks: readonly LitTask[],
  taskId: string,
  entry: TaskEntry,
) {
  const written = readEntry(entry);
  if (written.text === "") return tasks;
  return changeTask(tasks, taskId, (task) => ({
    ...task,
    ...written,
    // What is done is marked on the row, never where a task is written.
    subtasks: written.subtasks.map((subtask) => ({
      ...subtask,
      isDone:
        task.subtasks.find(({ id }) => id === subtask.id)?.isDone ??
        subtask.isDone,
    })),
    isDone: task.isDone && written.when === "today",
  }));
}

export function toggleTask(tasks: readonly LitTask[], taskId: string) {
  return changeTask(tasks, taskId, (task) => ({
    ...task,
    isDone: !task.isDone && task.when === "today",
  }));
}

// Under a done task every box is already full, so a press there has nothing to change.
export function toggleSubtask(
  tasks: readonly LitTask[],
  taskId: string,
  subtaskId: string,
) {
  return changeTask(tasks, taskId, (task) => {
    if (task.isDone) return task;
    return {
      ...task,
      subtasks: task.subtasks.map((subtask) =>
        subtask.id === subtaskId
          ? { ...subtask, isDone: !subtask.isDone }
          : subtask,
      ),
    };
  });
}

export function readTodayTasks(tasks: readonly LitTask[]) {
  return tasks.filter(({ when }) => when === "today");
}

// By time, which as "08:00" sorts as text.
export function readReminders(tasks: readonly LitTask[]) {
  return readTodayTasks(tasks)
    .filter(({ isDone, reminder }) => !isDone && reminder !== null)
    .sort((one, other) =>
      (one.reminder ?? "").localeCompare(other.reminder ?? ""),
    );
}

function toScore(totalXp: number): Score {
  return {
    level: Math.floor(totalXp / LEVEL_XP) + 1,
    xp: totalXp % LEVEL_XP,
  };
}

// How many tasks are left to the next level.
export function countTasksToLevel({ xp }: Score) {
  return Math.ceil((LEVEL_XP - xp) / TASK_XP);
}

// Always counted from the tasks, never kept: undoing gives back exactly what completing gave.
export function readScore(
  tasks: readonly LitTask[],
): Score & Readonly<{ attributes: Record<Attribute, Score> }> {
  const totals = { ...EARLIER_XP };
  for (const { attribute, isDone } of tasks)
    if (isDone) totals[attribute] += TASK_XP;
  const totalXp = ATTRIBUTES.reduce((sum, name) => sum + totals[name], 0);
  return {
    ...toScore(totalXp),
    attributes: {
      strength: toScore(totals.strength),
      intelligence: toScore(totals.intelligence),
      vigor: toScore(totals.vigor),
      focus: toScore(totals.focus),
    },
  };
}
