import { useRef, type ReactNode } from "react";
import { CheckBox } from "./check-box";
import type { LitTask } from "./lit-state";

type TaskRowProps = Readonly<{
  task: LitTask;
  onToggle: (row: HTMLSpanElement) => void;
  // The attribute of the task.
  children: ReactNode;
}>;

export function TaskRow({ task, onToggle, children }: TaskRowProps) {
  const { text, isDone } = task;
  const contentRef = useRef<HTMLSpanElement>(null);

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-border bg-card px-3 py-2">
      <label className="flex min-h-11 min-w-32 flex-1 cursor-pointer items-center">
        {/* The reaction is drawn around the box and the name together, so it never covers the name. */}
        <span
          ref={contentRef}
          className="press relative flex min-w-0 items-center gap-3 rounded-lg"
        >
          {/* Over what a pressed control adds around itself (motion.css): the press ends on the box, where it started. */}
          <span className="relative z-1 size-7 flex-none">
            <input
              type="checkbox"
              checked={isDone}
              onChange={() => {
                if (contentRef.current) onToggle(contentRef.current);
              }}
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg"
            />
            <CheckBox isChecked={isDone} />
          </span>
          <span
            className={`min-w-0 leading-snug wrap-anywhere ${isDone ? "text-muted-foreground line-through" : ""}`}
          >
            {text}
          </span>
        </span>
      </label>
      {children}
    </li>
  );
}
