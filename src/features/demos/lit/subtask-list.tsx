import { useId } from "react";
import { CheckBox } from "./check-box";
import type { LitTask } from "./lit-state";
import { MarkedText } from "./marked-text";
import { isSubtaskDone, type Subtask } from "./task-details";

type SubtaskListProps = Readonly<{
  task: LitTask;
  query: string;
  onToggle: (subtask: Subtask, row: Element) => void;
}>;

// Under a task done all of them are done, and there is nothing to press.
export function SubtaskList({ task, query, onToggle }: SubtaskListProps) {
  const listId = useId();

  return (
    <ul aria-label={task.text} className="pb-1 pl-9.5">
      {task.subtasks.map((subtask) => {
        const isDone = isSubtaskDone(task, subtask);
        return (
          <li key={subtask.id} className="flex">
            <div className="press relative flex min-w-0 items-center rounded-xl">
              <span className="relative z-1 -ml-2.5 grid size-11 flex-none place-items-center">
                <input
                  id={`${listId}-${subtask.id}`}
                  type="checkbox"
                  checked={isDone}
                  disabled={task.isDone}
                  onChange={({ currentTarget }) => {
                    const row = currentTarget.closest(".press");
                    if (row) onToggle(subtask, row);
                  }}
                  className="absolute inset-0 cursor-pointer appearance-none rounded-xl disabled:cursor-default"
                />
                <span className="pointer-events-none relative size-6">
                  <CheckBox isChecked={isDone} />
                </span>
              </span>
              <label
                htmlFor={`${listId}-${subtask.id}`}
                className={`relative z-1 min-w-0 py-2.5 leading-6 wrap-anywhere ${isDone ? "text-muted-foreground line-through" : ""} ${task.isDone ? "" : "cursor-pointer"}`}
              >
                <MarkedText text={subtask.text} query={query} />
              </label>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
