import { useId, useRef, useState, type ReactNode } from "react";
import { cleanText } from "../written-text";
import { PanelEnd } from "./panel-end";

const FIELD =
  "w-full rounded-2xl border border-brand-outline bg-background px-4 text-lg @max-[19rem]/app:px-3 @max-[19rem]/app:text-base placeholder:text-muted-foreground placeholder:opacity-100 aria-invalid:border-foreground";

type WordsFormProps = Readonly<{
  // The name of the field, and what stands in it while it is empty.
  label: string;
  words: string;
  onWords: (words: string) => void;
  limit: number;
  // Says the limit, once there is no room for another letter.
  limitText: string;
  // With more than one line, Enter starts another.
  isLong?: boolean;
  // Why nothing was saved.
  noWords: string;
  submit: string;
  notice: string;
  // The field takes the focus when the panel opens.
  hasFocus: boolean;
  // Only with something written.
  onSave: () => void;
  // Between the field and the end of the panel.
  options?: ReactNode;
  // At the left of the main button.
  children?: ReactNode;
}>;

// The form of a panel with one text to write: the name of a task, a note, or the name of a folder.
export function WordsForm({
  label,
  words,
  onWords,
  limit,
  limitText,
  isLong = false,
  noWords,
  submit,
  notice,
  hasFocus,
  onSave,
  options,
  children,
}: WordsFormProps) {
  const reasonId = useId();
  const limitId = useId();
  const placeRef = useRef<HTMLFormElement>(null);
  const [isRefused, setIsRefused] = useState(false);
  const isWritten = cleanText(words, limit) !== "";
  const isInvalid = isRefused && !isWritten;
  const isFull = words.length >= limit;
  const descriptions = [isInvalid && reasonId, isFull && limitId].filter(
    Boolean,
  );
  const field = {
    "data-panel-focus": hasFocus ? "" : undefined,
    "data-words": "",
    "aria-label": label,
    placeholder: label,
    value: words,
    maxLength: limit,
    autoComplete: "off",
    // Some browsers check the spelling online: what is typed here never leaves the page.
    spellCheck: false,
    "aria-invalid": isInvalid,
    "aria-describedby": descriptions.join(" ") || undefined,
    onChange: ({ target }: Readonly<{ target: { value: string } }>) => {
      onWords(target.value);
    },
  } as const;

  return (
    <form
      ref={placeRef}
      onSubmit={(event) => {
        event.preventDefault();
        setIsRefused(!isWritten);
        if (isWritten) onSave();
        else
          placeRef.current?.querySelector<HTMLElement>("[data-words]")?.focus();
      }}
      className="-mx-4.75 flex flex-col px-4.75"
    >
      {isLong ? (
        <textarea
          {...field}
          rows={4}
          className={`${FIELD} resize-none py-3 leading-snug`}
        />
      ) : (
        <input
          {...field}
          type="text"
          enterKeyHint="done"
          className={`${FIELD} min-h-14 text-ellipsis`}
        />
      )}
      <div aria-live="polite">
        {isInvalid && (
          <p id={reasonId} className="pt-2 font-medium">
            {noWords}
          </p>
        )}
        {isFull && (
          <p id={limitId} className="pt-2 text-sm text-muted-foreground">
            {limitText}
          </p>
        )}
      </div>
      {options}
      <PanelEnd submit={submit} notice={notice}>
        {children}
      </PanelEnd>
    </form>
  );
}
