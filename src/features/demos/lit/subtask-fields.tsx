import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../demo-registry";
import { CROSS_ICON, PLUS_ICON } from "./lit-icons";
import {
  cleanName,
  createSubtask,
  SUBTASKS_MAX,
  TASK_MAX_LENGTH,
  type Subtask,
} from "./task-details";
import { TASK_TEXTS } from "./task-texts";

// Where the focus goes when no field is left.
const ADD = "add";

const isBlank = ({ text }: Subtask) => cleanName(text) === "";

type SubtaskFieldsProps = DemoProps &
  Readonly<{
    subtasks: readonly Subtask[];
    onSubtasks: (subtasks: readonly Subtask[]) => void;
  }>;

export function SubtaskFields({
  locale,
  subtasks,
  onSubtasks,
}: SubtaskFieldsProps) {
  const texts = TASK_TEXTS[locale];
  const placeRef = useRef<HTMLDivElement>(null);
  // A new object each time: the same place can take the focus twice.
  const [nextFocus, setNextFocus] = useState<Readonly<{ id: string }>>();

  useEffect(() => {
    if (nextFocus)
      placeRef.current
        ?.querySelector<HTMLElement>(`[data-subtask="${nextFocus.id}"]`)
        ?.focus();
  }, [nextFocus]);

  // One empty field at a time: the one that is there takes the focus.
  function startNext() {
    const blank = subtasks.find(isBlank);
    if (!blank && subtasks.length >= SUBTASKS_MAX) return;
    const next = blank ?? createSubtask();
    if (!blank) onSubtasks([...subtasks, next]);
    setNextFocus(next);
  }

  function remove(subtask: Subtask) {
    const index = subtasks.indexOf(subtask);
    onSubtasks(subtasks.filter((other) => other !== subtask));
    setNextFocus(subtasks[index + 1] ?? subtasks[index - 1] ?? { id: ADD });
  }

  return (
    <div ref={placeRef} className="flex flex-col items-start gap-3">
      {subtasks.map((subtask, index) => {
        const name = texts.subtask(index + 1);
        return (
          <div key={subtask.id} className="flex w-full items-center gap-1">
            <input
              data-subtask={subtask.id}
              data-panel-focus={isBlank(subtask) ? "" : undefined}
              type="text"
              aria-label={name}
              placeholder={name}
              value={subtask.text}
              maxLength={TASK_MAX_LENGTH}
              autoComplete="off"
              // Some browsers check the spelling online: what is typed here never leaves the page.
              spellCheck={false}
              enterKeyHint="next"
              onChange={({ target }) => {
                onSubtasks(
                  subtasks.map((other) =>
                    other === subtask
                      ? { ...subtask, text: target.value }
                      : other,
                  ),
                );
              }}
              onKeyDown={({ key, nativeEvent }) => {
                // The Enter that ends a word in a Japanese or Chinese keyboard is not an answer yet.
                if (key === "Enter" && !nativeEvent.isComposing) startNext();
              }}
              className="min-h-12 w-0 flex-1 rounded-xl border border-brand-outline bg-background px-4 text-ellipsis placeholder:text-muted-foreground placeholder:opacity-100"
            />
            <button
              type="button"
              aria-label={texts.removeSubtask(cleanName(subtask.text) || name)}
              onClick={() => {
                remove(subtask);
              }}
              className="grid size-11 flex-none cursor-pointer place-items-center rounded-xl p-3 -outline-offset-3 transition-colors hover:bg-secondary"
            >
              {CROSS_ICON}
            </button>
          </div>
        );
      })}
      {subtasks.length < SUBTASKS_MAX ? (
        <button
          type="button"
          data-subtask={ADD}
          onClick={startNext}
          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-secondary px-4 text-left font-medium transition-colors hover:bg-foreground hover:text-background"
        >
          <span className="size-4 flex-none">{PLUS_ICON}</span>
          {texts.addSubtask}
        </button>
      ) : (
        <p className="text-sm text-muted-foreground">
          {texts.mostSubtasks(SUBTASKS_MAX)}
        </p>
      )}
    </div>
  );
}
