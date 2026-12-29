import type { ReactNode } from "react";
import type { DemoProps } from "../demo-registry";
import { AttributeTag } from "./attribute-tag";
import { REMINDER_ICON, REPEAT_ICON, SUBTASKS_ICON } from "./lit-icons";
import type { LitTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { isSubtaskDone } from "./task-details";
import { TODAY_TEXTS } from "./today-texts";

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

// Under the words of a task: its attribute, and the details it has.
export function TaskMarks({
  locale,
  task,
}: DemoProps & Readonly<{ task: LitTask }>) {
  const { attribute, reminder, repeat, subtasks } = task;
  const texts = TODAY_TEXTS[locale].row;
  const doneCount = subtasks.filter((subtask) =>
    isSubtaskDone(task, subtask),
  ).length;

  return (
    <span className="mt-1 flex flex-wrap items-start gap-x-4 gap-y-1">
      <AttributeTag
        attribute={attribute}
        name={LIT_TEXTS[locale].attributes[attribute]}
      />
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
  );
}
