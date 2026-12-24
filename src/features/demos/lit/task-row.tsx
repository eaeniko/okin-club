import { useRef } from "react";
import type { DemoProps } from "../demo-registry";
import { CheckBox } from "./check-box";
import type { LitTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

type TaskRowProps = DemoProps &
  Readonly<{
    task: LitTask;
    onToggle: (row: HTMLSpanElement) => void;
    onChangeAttribute: (chip: HTMLButtonElement) => void;
  }>;

export function TaskRow({
  locale,
  task,
  onToggle,
  onChangeAttribute,
}: TaskRowProps) {
  const texts = LIT_TEXTS[locale];
  const { text, attribute, isDone } = task;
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
      <button
        type="button"
        onClick={({ currentTarget }) => {
          onChangeAttribute(currentTarget);
        }}
        className="relative ml-auto flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-product/60 px-3 text-sm font-semibold text-product-text transition-colors hover:border-foreground hover:text-foreground"
      >
        {texts.attributes[attribute]}{" "}
        <span className="sr-only">{texts.changeAttribute(text)}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3.5 fill-none stroke-current"
        >
          <path d="M5 6.5L8 3.5L11 6.5M5 9.5L8 12.5L11 9.5" />
        </svg>
      </button>
    </li>
  );
}
