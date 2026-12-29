import { DemoPanel } from "../demo-panel";
import { addTask, type TaskEntry } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { TaskForm, type TaskDraft } from "./task-form";
import { TODAY_TEXTS } from "./today-texts";
import { useLitAct, type LitActOptions } from "./use-lit-act";

type NewTaskProps = LitActOptions &
  Readonly<{ draft: TaskDraft; onDraft: (draft: TaskDraft) => void }>;

function NewTask({ draft, onDraft, ...options }: NewTaskProps) {
  const act = useLitAct(options);
  const { locale, state } = options;

  function add(entry: TaskEntry, button: HTMLButtonElement) {
    const tasks = addTask(state.tasks, entry);
    const [added] = tasks;
    if (tasks === state.tasks || !added) return;
    const texts = LIT_TEXTS[locale];
    const attribute = texts.attributes[added.attribute];
    act(
      button,
      { ...state, tasks },
      {
        kind: "save",
        gain: attribute,
        message: texts.added(added.text, attribute),
      },
    );
  }

  return (
    <TaskForm locale={locale} draft={draft} onDraft={onDraft} onAdd={add} />
  );
}

// The form of a task as it always was, inside a panel, until the one of spec 015 (task 7 of its plan).
export function TaskPanel({
  onClose,
  ...props
}: NewTaskProps & Readonly<{ onClose: () => void }>) {
  const { newTask, close } = TODAY_TEXTS[props.locale];
  return (
    <DemoPanel
      app="lit"
      locale={props.locale}
      title={newTask}
      closeText={close}
      onClose={onClose}
    >
      <NewTask {...props} />
    </DemoPanel>
  );
}
