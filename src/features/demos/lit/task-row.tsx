import { useRef, type ReactNode } from "react";
import { CheckBox } from "./check-box";
import { TASK_XP, type LitTask } from "./lit-state";
import { MarkedText } from "./marked-text";
import { SubtaskList } from "./subtask-list";
import type { Subtask } from "./task-details";

type TaskRowProps = Readonly<{
  // The name of the group, on the first task of it: with a row of its own it would count as one more task of the list.
  title?: string;
  task: LitTask;
  query: string;
  // Before the words of the task, in the name of the button that opens them.
  editText: string;
  onEdit: () => void;
  onToggle: (row: Element) => void;
  onToggleSubtask: (subtask: Subtask, row: Element) => void;
  // Under the words of the task (task-marks.tsx).
  children: ReactNode;
}>;

export function TaskRow({
  title,
  task,
  query,
  editText,
  onEdit,
  onToggle,
  onToggleSubtask,
  children,
}: TaskRowProps) {
  const { text, isDone, subtasks } = task;
  const isToday = task.when === "today";
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <li className="group/task border-b border-border">
      {title !== undefined && (
        <h4 className="pt-5 text-sm font-semibold text-muted-foreground group-first/task:pt-0">
          {title}
        </h4>
      )}
      <div className="flex items-center gap-3">
        {/* The reaction is drawn around all of this, so it never covers a word of the task. */}
        <div
          ref={contentRef}
          // Where the answer to what was saved in a panel is drawn.
          data-task={task.id}
          className="press relative flex min-w-0 gap-1.5 rounded-xl"
        >
          {/* Over what a pressed control adds around itself (motion.css): the press ends on the box, where it started. */}
          <span className="relative z-1 -ml-1.5 grid w-11 flex-none place-items-center self-stretch">
            {isToday && (
              <>
                <input
                  type="checkbox"
                  aria-label={text}
                  checked={isDone}
                  onChange={() => {
                    if (contentRef.current) onToggle(contentRef.current);
                  }}
                  className="absolute inset-0 m-auto size-11 cursor-pointer appearance-none rounded-xl"
                />
                <span className="pointer-events-none relative size-8">
                  <CheckBox isChecked={isDone} />
                </span>
              </>
            )}
          </span>
          {/* It leans with the whole row, and not by itself. */}
          <button
            type="button"
            onClick={onEdit}
            className="relative z-1 min-w-11 transform-none! cursor-pointer rounded-xl pt-2.5 pb-3 text-left"
          >
            <span className="sr-only">{editText}</span>{" "}
            <span
              className={`block text-lg/6 wrap-anywhere ${isDone ? "text-muted-foreground line-through" : ""}`}
            >
              <MarkedText text={text} query={query} />
            </span>{" "}
            {children}
          </button>
        </div>
        {isToday && !isDone && (
          <p className="ml-auto flex-none text-sm font-semibold text-muted-foreground @max-[19rem]/app:hidden">
            {`+${String(TASK_XP)} XP`}
          </p>
        )}
      </div>
      {/* Tomorrow there is nothing to mark yet. */}
      {isToday && subtasks.length > 0 && (
        <SubtaskList task={task} query={query} onToggle={onToggleSubtask} />
      )}
    </li>
  );
}
