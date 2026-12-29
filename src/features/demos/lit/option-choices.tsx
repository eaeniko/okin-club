import type { ReactNode } from "react";
import { CHECK_ICON } from "./lit-icons";

type OptionChoicesProps<Value> = Readonly<{
  // What the group chooses, for a screen reader.
  label: string;
  choices: readonly Readonly<{
    value: Value;
    name: string;
    icon?: ReactNode;
  }>[];
  chosen: Value;
  onChoose: (value: Value) => void;
}>;

// The choices of one option of a task, or of a note. A press chooses and leaves, so they are buttons: the arrows of a radio
// button would choose, and leave, at the first step.
export function OptionChoices<Value extends string | null>({
  label,
  choices,
  chosen,
  onChoose,
}: OptionChoicesProps<Value>) {
  return (
    <div role="group" aria-label={label} className="flex flex-col">
      {choices.map(({ value, name, icon }) => {
        const isChosen = value === chosen;
        return (
          <button
            // Not the name: a folder may have the one of another choice.
            key={String(value)}
            type="button"
            aria-pressed={isChosen}
            data-panel-focus={isChosen ? "" : undefined}
            onClick={() => {
              onChoose(value);
            }}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 @max-[19rem]/app:gap-2 @max-[19rem]/app:px-1 text-left font-medium -outline-offset-3 transition-colors hover:bg-foreground/10 aria-pressed:bg-secondary"
          >
            {icon && (
              <span className="size-5 flex-none text-muted-foreground">
                {icon}
              </span>
            )}
            <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
            {isChosen && (
              <span className="size-4 flex-none text-product">
                {CHECK_ICON}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
