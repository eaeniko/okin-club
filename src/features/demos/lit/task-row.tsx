import { useRef, type ReactNode } from "react";
import { CheckBox } from "./check-box";
import { REMINDER_ICON, REPEAT_ICON, SUBTASKS_ICON } from "./lit-icons";
import { TASK_XP, type LitTask } from "./lit-state";
import { MarkedText } from "./marked-text";
import { SubtaskList } from "./subtask-list";
import { isSubtaskDone, type Subtask } from "./task-details";
import type { RowTexts } from "./today-texts";

type DetailProps = Readonly<{
  icon: ReactNode;
  // Told only to a screen reader, before what shows.
  label: string;
  children?: ReactNode;
}>;

function Detail({ icon, label, children }: DetailProps) {
  return (
    <>
      {" "}
      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <span className="size-4 flex-none">{icon}</span>
        <span>
          <span className="sr-only">{label}</span>
          {children}
        </span>
      </span>
    </>
  );
}

type TaskRowProps = Readonly<{
  task: LitTask;
  texts: RowTexts;
  query: string;
  // Before the words of the task, in the name of the button that opens them.
  editText: string;
  onEdit: () => void;
  onToggle: (row: Element) => void;
  onToggleSubtask: (subtask: Subtask, row: Element) => void;
  // The attribute of the task.
  children: ReactNode;
}>;

export function TaskRow({
  task,
  texts,
  query,
  editText,
  onEdit,
  onToggle,
  onToggleSubtask,
  children,
}: TaskRowProps) {
  const { text, isDone, reminder, repeat, subtasks } = task;
  const isToday = task.when === "today";
  const contentRef = useRef<HTMLDivElement>(null);
  const doneCount = subtasks.filter((subtask) =>
    isSubtaskDone(task, subtask),
  ).length;

  return (
    <li className="border-b border-border">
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
            <span className="mt-1 flex flex-wrap items-start gap-x-4 gap-y-1">
              {children}
              {reminder !== null && (
                <Detail icon={REMINDER_ICON} label={texts.reminder}>
                  {reminder}
                </Detail>
              )}
              {repeat !== "never" && (
                <Detail icon={REPEAT_ICON} label={texts.repeats[repeat]} />
              )}
              {subtasks.length > 0 && (
                <Detail icon={SUBTASKS_ICON} label={texts.subtasks}>
                  {texts.countOf(doneCount, subtasks.length)}
                </Detail>
              )}
            </span>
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
