import { ATTRIBUTES, guessAttribute, type Attribute } from "./guess-attribute";

export const TASK_MAX_LENGTH = 60;
export const TASK_XP = 20;
export const LEVEL_XP = 100;

const SAMPLE_TASKS = [
  { id: "read", attribute: "intelligence", isDone: true },
  { id: "run", attribute: "vigor", isDone: true },
  { id: "bills", attribute: "focus", isDone: false },
  { id: "train", attribute: "strength", isDone: false },
] as const;
export type SampleTaskId = (typeof SAMPLE_TASKS)[number]["id"];

// What the sample player had before the tasks on the screen.
const EARLIER_XP: Record<Attribute, number> = {
  strength: 40,
  intelligence: 140,
  vigor: 120,
  focus: 20,
};

type TaskOrigin = "sample" | "person" | "assistant";
export type LitTask = Readonly<{
  id: string;
  text: string;
  attribute: Attribute;
  // The one it entered the list with: any other one now is a correction of the person's.
  firstAttribute: Attribute;
  origin: TaskOrigin;
  isDone: boolean;
}>;
export type Score = Readonly<{ level: number; xp: number }>;

export function createTasks(
  texts: Readonly<Record<SampleTaskId, string>>,
): readonly LitTask[] {
  return SAMPLE_TASKS.map((task) => ({
    ...task,
    text: texts[task.id],
    firstAttribute: task.attribute,
    origin: "sample",
  }));
}

export function addTask(
  tasks: readonly LitTask[],
  typed: string,
  attribute = guessAttribute(typed),
  origin: TaskOrigin = "person",
) {
  const text = Array.from(typed.trim()).slice(0, TASK_MAX_LENGTH).join("");
  if (text === "") return tasks;
  const task: LitTask = {
    // No task ever leaves the list, so its size never repeats.
    id: `task-${String(tasks.length)}`,
    text,
    attribute,
    firstAttribute: attribute,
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
    (list, text) => addTask(list, text, guessAttribute(text), "assistant"),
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

export function setAttribute(
  tasks: readonly LitTask[],
  taskId: string,
  attribute: Attribute,
) {
  return changeTask(tasks, taskId, (task) => ({ ...task, attribute }));
}

export function toggleTask(tasks: readonly LitTask[], taskId: string) {
  return changeTask(tasks, taskId, (task) => ({
    ...task,
    isDone: !task.isDone,
  }));
}

function toScore(totalXp: number): Score {
  return {
    level: Math.floor(totalXp / LEVEL_XP) + 1,
    xp: totalXp % LEVEL_XP,
  };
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
