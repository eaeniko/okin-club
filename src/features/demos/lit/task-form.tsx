import { useId, useRef, useState } from "react";
import type { DemoProps } from "../demo-registry";
import { AttributeChoices } from "./attribute-choices";
import { guessAttribute, type Attribute } from "./guess-attribute";
import type { TaskEntry } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { NO_DETAILS, TASK_MAX_LENGTH } from "./task-details";

// The task being written and the attribute the person chose for it, if any.
export type TaskDraft = Readonly<{
  text: string;
  correction: Attribute | null;
}>;
export const EMPTY_DRAFT: TaskDraft = { text: "", correction: null };

type TaskFormProps = DemoProps &
  Readonly<{
    // Kept by the demo, so another tab does not lose it.
    draft: TaskDraft;
    onDraft: (draft: TaskDraft) => void;
    onAdd: (entry: TaskEntry, button: HTMLButtonElement) => void;
  }>;

type ExamplesProps = DemoProps &
  Readonly<{ onPick: (example: string) => void }>;

function Examples({ locale, onPick }: ExamplesProps) {
  const { examplesLabel, examples } = LIT_TEXTS[locale];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">{examplesLabel}</span>
      {examples.map((example) => (
        <button
          key={example}
          type="button"
          onClick={() => {
            onPick(example);
          }}
          className="min-h-11 cursor-pointer rounded-full border border-brand-outline px-4 text-sm font-medium transition-colors hover:border-foreground"
        >
          {example}
        </button>
      ))}
    </div>
  );
}

export function TaskForm({ locale, draft, onDraft, onAdd }: TaskFormProps) {
  const texts = LIT_TEXTS[locale];
  const fieldId = useId();
  const hintId = useId();
  const legendId = useId();
  const chosenId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const [pickedExample, setPickedExample] = useState("");
  const { text, correction } = draft;
  const isBlank = text.trim() === "";
  const attribute = correction ?? guessAttribute(text);

  // Only for an example as it was picked: what the person types is not read out letter by letter.
  const isAsPicked = !isBlank && text === pickedExample && correction === null;

  // Another task in the field: the correction was for the one before.
  function startTask(nextText: string) {
    onDraft({ text: nextText, correction: null });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (isBlank || !addRef.current) return;
        onAdd({ ...NO_DETAILS, text, attribute: correction }, addRef.current);
        startTask("");
        // Enter on a choice adds the task too, and the choices leave with it: the focus needs a place.
        if (document.activeElement?.matches("[type=radio]"))
          fieldRef.current?.focus();
      }}
      className="flex flex-col gap-3"
    >
      <h3 className="text-xl font-semibold">
        <label htmlFor={fieldId}>{texts.fieldLabel}</label>
      </h3>
      <Examples
        locale={locale}
        onPick={(example) => {
          startTask(example);
          setPickedExample(example);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <input
          ref={fieldRef}
          data-panel-focus
          id={fieldId}
          type="text"
          value={text}
          maxLength={TASK_MAX_LENGTH}
          autoComplete="off"
          // Some browsers check the spelling online: what is typed here never leaves the page (AC-9).
          spellCheck={false}
          enterKeyHint="done"
          aria-describedby={isBlank ? hintId : `${legendId} ${chosenId}`}
          onChange={({ target }) => {
            setPickedExample("");
            if (target.value.trim() === "") startTask(target.value);
            else onDraft({ text: target.value, correction });
          }}
          className="min-h-12 w-0 min-w-32 flex-auto rounded-2xl border border-brand-outline bg-card px-4"
        />
        <button
          ref={addRef}
          type="submit"
          className="min-h-12 cursor-pointer rounded-full border border-transparent bg-product-button px-6 font-semibold text-on-product transition-colors hover:bg-foreground hover:text-background"
        >
          {texts.add}
        </button>
      </div>
      {/* The choices keep their room while nothing is written: the panel stands on its bottom, and Add would move under the
          finger. */}
      <div className="grid *:[grid-area:1/1]">
        {isBlank && (
          <p id={hintId} className="text-sm text-muted-foreground">
            {texts.guessHint}
          </p>
        )}
        <div style={{ visibility: isBlank ? "hidden" : "visible" }}>
          <AttributeChoices
            legendId={legendId}
            chosenId={chosenId}
            legend={texts.guess}
            names={texts.attributes}
            chosen={attribute}
            onChoose={(chosen) => {
              onDraft({ text, correction: chosen });
            }}
          />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {isAsPicked && texts.guessed(text, texts.attributes[attribute])}
      </p>
    </form>
  );
}
