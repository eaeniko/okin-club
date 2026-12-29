import { useRef } from "react";
import { foldText } from "../fold-text";
import type { DemoProps } from "../demo-registry";
import { AttributeTag } from "./attribute-tag";
import { findTasks } from "./lit-search";
import type { LitTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import type { Subtask } from "./task-details";
import { TaskRow } from "./task-row";
import { TASK_TEXTS } from "./task-texts";
import { TODAY_TEXTS } from "./today-texts";

type TaskGroup = Readonly<{
  id: string;
  title: string;
  tasks: readonly LitTask[];
}>;

const isForTomorrow = ({ when }: LitTask) => when === "tomorrow";

function groupTasks(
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

type TaskListProps = DemoProps &
  Readonly<{
    tasks: readonly LitTask[];
    query: string;
    onClearQuery: () => void;
    onToggle: (task: LitTask, row: Element) => void;
    onToggleSubtask: (task: LitTask, subtask: Subtask, row: Element) => void;
    onEdit: (task: LitTask) => void;
  }>;

export function TaskList({
  locale,
  tasks,
  query,
  onClearQuery,
  onToggle,
  onToggleSubtask,
  onEdit,
}: TaskListProps) {
  const texts = TODAY_TEXTS[locale];
  const haveRowsMoved = useRef(false);
  const isSearching = foldText(query) !== "";
  const shown = groupTasks(findTasks(tasks, query), texts.groups);
  const found = shown.flatMap((group) => group.tasks);

  if (found.length === 0 && isSearching)
    return (
      <div className="flex flex-col items-start gap-3">
        <h4 className="font-semibold">{texts.search.nothing}</h4>
        <button
          type="button"
          onClick={onClearQuery}
          className="relative min-h-11 cursor-pointer rounded-xl bg-secondary px-4 font-medium transition-colors hover:bg-foreground hover:text-background"
        >
          {texts.search.clearAll}
        </button>
      </div>
    );

  const groups = isSearching
    ? [{ id: "found", title: texts.search.found(found.length), tasks: found }]
    : shown;
  const readRow = (task: LitTask) => (
    <TaskRow
      key={task.id}
      task={task}
      texts={texts.row}
      query={query}
      editText={TASK_TEXTS[locale].edit}
      onEdit={() => {
        onEdit(task);
      }}
      onToggle={(row) => {
        haveRowsMoved.current = true;
        onToggle(task, row);
      }}
      onToggleSubtask={(subtask, row) => {
        onToggleSubtask(task, subtask, row);
      }}
    >
      <AttributeTag
        attribute={task.attribute}
        name={LIT_TEXTS[locale].attributes[task.attribute]}
      />
    </TaskRow>
  );

  return (
    // One list for every group: a task that changes group is moved, never made again, so the focus and the drawing of its
    // reaction go with it.
    <ul
      aria-label={LIT_TEXTS[locale].tasksTitle}
      // A task done moves the rows: the rest of a double click would fall on another task.
      onClickCapture={(event) => {
        if (event.detail <= 1) haveRowsMoved.current = false;
        if (!haveRowsMoved.current) return;
        event.preventDefault();
        event.stopPropagation();
      }}
      className="flex flex-col"
    >
      {groups.flatMap(({ id, title, tasks: rows }) => [
        <li key={`title-${id}`} className="pt-5 first:pt-0">
          <h4 className="text-sm font-semibold text-muted-foreground">
            {title}
          </h4>
        </li>,
        ...rows.map(readRow),
      ])}
    </ul>
  );
}
