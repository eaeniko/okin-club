import { useId, useRef, useState } from "react";
import type { DemoProps } from "../demo-registry";
import { guessAttribute } from "./guess-attribute";
import { TASK_MAX_LENGTH } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

type TaskFormProps = DemoProps &
  Readonly<{ onAdd: (text: string, button: HTMLButtonElement) => void }>;

export function TaskForm({ locale, onAdd }: TaskFormProps) {
  const texts = LIT_TEXTS[locale];
  const fieldId = useId();
  const guessId = useId();
  const addRef = useRef<HTMLButtonElement>(null);
  const [text, setText] = useState("");
  const isBlank = text.trim() === "";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (isBlank || !addRef.current) return;
        onAdd(text, addRef.current);
        setText("");
      }}
      className="flex flex-col gap-3"
    >
      <h3 className="text-xl font-semibold">
        <label htmlFor={fieldId}>{texts.fieldLabel}</label>
      </h3>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {texts.examplesLabel}
        </span>
        {texts.examples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setText(example);
            }}
            className="min-h-11 cursor-pointer rounded-full border border-brand-outline px-4 text-sm font-medium transition-colors hover:border-foreground"
          >
            {example}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          id={fieldId}
          type="text"
          value={text}
          maxLength={TASK_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="done"
          aria-describedby={guessId}
          onChange={({ target }) => {
            setText(target.value);
          }}
          className="min-h-12 w-0 min-w-32 flex-auto rounded-2xl border border-brand-outline bg-card px-4"
        />
        <button
          ref={addRef}
          type="submit"
          className="min-h-12 cursor-pointer rounded-full bg-product px-6 font-semibold text-on-product transition-colors hover:bg-foreground"
        >
          {texts.add}
        </button>
      </div>
      <p id={guessId} className="text-sm text-muted-foreground">
        {isBlank ? (
          texts.guessHint
        ) : (
          <>
            {texts.guess}{" "}
            <strong className="font-semibold text-product-text">
              {texts.attributes[guessAttribute(text)]}
            </strong>
          </>
        )}
      </p>
    </form>
  );
}
