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
  const haveRowsMoved = useRef(false);

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h3 className="text-xl font-semibold">{LIT_TEXTS[locale].tasksTitle}</h3>
      <ul
        // A group that opens or closes moves the rows: the rest of a double click would fall on another task.
        onClickCapture={(event) => {
          if (event.detail <= 1) haveRowsMoved.current = false;
          if (!haveRowsMoved.current) return;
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
                haveRowsMoved.current = true;
                setOpenTaskId(isOpen ? task.id : null);
              }}
              onChoose={(attribute, chip) => {
                onSetAttribute(task, attribute, chip);
              }}
            />
          </TaskRow>
        ))}
      </ul>
    </section>
  );
}
