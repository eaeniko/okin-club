import { useRef, useState } from "react";
import type { DemoProps } from "../demo-registry";
import { AttributePicker } from "./attribute-picker";
import type { Attribute } from "./guess-attribute";
import type { LitTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { TaskRow } from "./task-row";

type TaskListProps = DemoProps &
  Readonly<{
    tasks: readonly LitTask[];
    onToggle: (task: LitTask, row: HTMLSpanElement) => void;
    onSetAttribute: (
      task: LitTask,
      attribute: Attribute,
      chip: HTMLButtonElement,
    ) => void;
  }>;

export function TaskList({
  locale,
  tasks,
  onToggle,
  onSetAttribute,
}: TaskListProps) {
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const hasJustChosen = useRef(false);

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h3 className="text-xl font-semibold">{LIT_TEXTS[locale].tasksTitle}</h3>
      <ul
        // Choosing closes the group and the rows go up: the rest of a double click would fall on another task.
        onClickCapture={(event) => {
          if (event.detail <= 1) hasJustChosen.current = false;
          if (!hasJustChosen.current) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        className="flex flex-col gap-2"
      >
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            onToggle={(row) => {
              onToggle(task, row);
            }}
          >
            <AttributePicker
              locale={locale}
              task={task}
              isOpen={task.id === openTaskId}
              onOpen={(isOpen) => {
                setOpenTaskId(isOpen ? task.id : null);
              }}
              onChoose={(attribute, chip) => {
                hasJustChosen.current = true;
                onSetAttribute(task, attribute, chip);
              }}
            />
          </TaskRow>
        ))}
      </ul>
    </section>
  );
}
