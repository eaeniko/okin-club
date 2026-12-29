import { percentOf } from "../percent-of";
import { readTodayTasks, type LitTask } from "./lit-state";

type TaskGroup = Readonly<{
  id: string;
  title: string;
  tasks: readonly LitTask[];
}>;

const isForTomorrow = ({ when }: LitTask) => when === "tomorrow";

// The groups with a task in them, in their order on the screen.
export function groupTasks(
  tasks: readonly LitTask[],
  titles: Readonly<Record<"todo" | "tomorrow" | "done", string>>,
): readonly TaskGroup[] {
  return [
    {
      id: "todo",
      title: titles.todo,
      tasks: tasks.filter((task) => !task.isDone && !isForTomorrow(task)),
    },
    {
      id: "tomorrow",
      title: titles.tomorrow,
      tasks: tasks.filter(isForTomorrow),
    },
    {
      id: "done",
      title: titles.done,
      tasks: tasks.filter(({ isDone }) => isDone),
    },
  ].filter((group) => group.tasks.length > 0);
}

export function readDay(tasks: readonly LitTask[]) {
  const today = readTodayTasks(tasks);
  const done = today.filter(({ isDone }) => isDone).length;
  return {
    done,
    total: today.length,
    percent: today.length === 0 ? 0 : percentOf(done, today.length),
  };
}
