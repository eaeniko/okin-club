import { useId, useRef, useState } from "react";
import { DemoPanel } from "../demo-panel";
import type { DemoProps } from "../demo-registry";
import { CHEVRON_ICON } from "./lit-icons";
import type { TaskEntry } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import {
  cleanName,
  cleanSubtasks,
  createSubtask,
  TASK_MAX_LENGTH,
} from "./task-details";
import { OptionPage, OptionRows, type TaskOption } from "./task-options";
import { TASK_TEXTS } from "./task-texts";
import { TODAY_TEXTS } from "./today-texts";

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
  const reasonId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const [isRefused, setIsRefused] = useState(false);
  const isNamed = cleanName(entry.text) !== "";
  const isInvalid = isRefused && !isNamed;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setIsRefused(!isNamed);
        if (isNamed) onSave();
        else fieldRef.current?.focus();
      }}
      className="-mx-4.75 flex flex-col px-4.75"
    >
      <input
        ref={fieldRef}
        data-panel-focus={isNew && lastOption === null ? "" : undefined}
        type="text"
        aria-label={texts.name}
        placeholder={texts.name}
        value={entry.text}
        maxLength={TASK_MAX_LENGTH}
        autoComplete="off"
        // Some browsers check the spelling online: what is typed here never leaves the page.
        spellCheck={false}
        enterKeyHint="done"
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? reasonId : undefined}
        onChange={({ target }) => {
          onEntry({ ...entry, text: target.value });
        }}
        className="min-h-14 w-full rounded-2xl border border-brand-outline bg-background px-4 text-lg text-ellipsis placeholder:text-muted-foreground placeholder:opacity-100 aria-invalid:border-foreground"
      />
      <div aria-live="polite">
        {isInvalid && (
          <p id={reasonId} className="pt-2 font-medium">
            {texts.noName}
          </p>
        )}
      </div>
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
      {/* Always in view, also over the keyboard of a phone: a panel too tall for the screen scrolls behind it. Inside the
          line around the glass, which is 1 px. */}
      <div className="sticky -bottom-4.75 -mx-4.75 mt-2 -mb-4.75 bg-card px-4.75 pt-2 pb-4 @5xl/app:rounded-b-3xl">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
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
          <button
            type="submit"
            className="ml-auto min-h-12 cursor-pointer rounded-full border border-transparent bg-product-button px-6 font-semibold text-on-product transition-colors hover:bg-foreground hover:text-background"
          >
            {isNew ? LIT_TEXTS[locale].add : texts.save}
          </button>
        </div>
        <p className="pt-2 text-right text-sm text-muted-foreground">
          {texts.nothingSaved}
        </p>
      </div>
    </form>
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
