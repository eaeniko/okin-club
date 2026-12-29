import { useId, useState } from "react";
import { DemoPanel } from "../demo-panel";
import type { DemoProps } from "../demo-registry";
import { CHEVRON_ICON } from "./lit-icons";
import type { TaskEntry } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { cleanSubtasks, createSubtask, TASK_MAX_LENGTH } from "./task-details";
import { OptionPage, OptionRows, type TaskOption } from "./task-options";
import { TASK_TEXTS } from "./task-texts";
import { TODAY_TEXTS } from "./today-texts";
import { WordsForm } from "./words-form";

function hasOptions(entry: TaskEntry) {
  const { when, reminder, repeat, subtasks, attribute } = entry;
  return (
    when !== "today" ||
    reminder !== null ||
    repeat !== "never" ||
    subtasks.length > 0 ||
    attribute !== null
  );
}

type TaskFormProps = DemoProps &
  Readonly<{
    entry: TaskEntry;
    onEntry: (entry: TaskEntry) => void;
    onSave: () => void;
    isNew: boolean;
    hasOptionsOpen: boolean;
    onOptions: (areOpen: boolean) => void;
    lastOption: TaskOption | null;
    onOpen: (option: TaskOption) => void;
  }>;

function TaskForm({
  locale,
  entry,
  onEntry,
  onSave,
  isNew,
  hasOptionsOpen,
  onOptions,
  lastOption,
  onOpen,
}: TaskFormProps) {
  const texts = TASK_TEXTS[locale];
  const optionsId = useId();

  return (
    <WordsForm
      label={texts.name}
      words={entry.text}
      onWords={(text) => {
        onEntry({ ...entry, text });
      }}
      limit={TASK_MAX_LENGTH}
      limitText={texts.mostCharacters(TASK_MAX_LENGTH)}
      noWords={texts.noName}
      submit={isNew ? LIT_TEXTS[locale].add : texts.save}
      notice={texts.nothingSaved}
      hasFocus={isNew && lastOption === null}
      onSave={onSave}
      options={
        <div id={optionsId} className="-mx-2 pt-2 empty:hidden">
          {hasOptionsOpen && (
            <OptionRows
              locale={locale}
              entry={entry}
              lastOption={lastOption}
              onOpen={onOpen}
            />
          )}
        </div>
      }
    >
      <button
        type="button"
        aria-expanded={hasOptionsOpen}
        aria-controls={optionsId}
        onClick={() => {
          onOptions(!hasOptionsOpen);
        }}
        className="-ml-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 font-medium transition-colors hover:bg-foreground/10"
      >
        {hasOptionsOpen ? texts.fewerOptions : texts.moreOptions}
        <span
          className={`size-4 flex-none ${hasOptionsOpen ? "-rotate-90" : "rotate-90"}`}
        >
          {CHEVRON_ICON}
        </span>
      </button>
    </WordsForm>
  );
}

type TaskPanelProps = DemoProps &
  Readonly<{
    // Kept by the demo, so closing the panel does not lose it.
    entry: TaskEntry;
    onEntry: (entry: TaskEntry) => void;
    // Only with a name written. The caller takes the panel away.
    onSave: () => void;
    onClose: () => void;
    isNew: boolean;
  }>;

// Creates a task, or edits one. An option opens in the place of the form, never over it.
export function TaskPanel({
  locale,
  entry,
  onEntry,
  onSave,
  onClose,
  isNew,
}: TaskPanelProps) {
  const { newTask, close } = TODAY_TEXTS[locale];
  const { editTask, options } = TASK_TEXTS[locale];
  const [hasOptionsOpen, setHasOptionsOpen] = useState(
    !isNew || hasOptions(entry),
  );
  const [option, setOption] = useState<TaskOption | null>(null);
  const [lastOption, setLastOption] = useState<TaskOption | null>(null);
  const formTitle = isNew ? newTask : editTask;

  function openOption(opened: TaskOption) {
    setOption(opened);
    setLastOption(opened);
    if (opened !== "subtasks") return;
    const written = cleanSubtasks(entry.subtasks);
    onEntry({
      ...entry,
      subtasks: written.length === 0 ? [createSubtask()] : written,
    });
  }

  function returnWith(next: TaskEntry) {
    onEntry({ ...next, subtasks: cleanSubtasks(next.subtasks) });
    setOption(null);
  }

  return (
    <DemoPanel
      app="lit"
      locale={locale}
      title={option ? options[option] : formTitle}
      closeText={close}
      onClose={onClose}
      onBack={
        option
          ? () => {
              returnWith(entry);
            }
          : undefined
      }
    >
      {option ? (
        <OptionPage
          locale={locale}
          option={option}
          entry={entry}
          onEntry={onEntry}
          onChoose={returnWith}
        />
      ) : (
        <TaskForm
          locale={locale}
          entry={entry}
          onEntry={onEntry}
          onSave={onSave}
          isNew={isNew}
          hasOptionsOpen={hasOptionsOpen}
          onOptions={setHasOptionsOpen}
          lastOption={lastOption}
          onOpen={openOption}
        />
      )}
    </DemoPanel>
  );
}
