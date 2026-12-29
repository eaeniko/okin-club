import { useEffect, useId, useRef } from "react";
import type { DemoProps } from "../demo-registry";
import { AttributeTag } from "./attribute-tag";
import { ATTRIBUTES, type Attribute } from "./guess-attribute";
import type { LitTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { TODAY_TEXTS } from "./today-texts";

type AttributePickerProps = DemoProps &
  Readonly<{
    task: LitTask;
    isOpen: boolean;
    onOpen: (isOpen: boolean) => void;
    onChoose: (attribute: Attribute, chip: HTMLButtonElement) => void;
  }>;

// The attribute of a task on a button, and the four of them under the row when it is pressed.
export function AttributePicker({
  locale,
  task,
  isOpen,
  onOpen,
  onChoose,
}: AttributePickerProps) {
  const texts = LIT_TEXTS[locale];
  const groupId = useId();
  const labelId = useId();
  const chipRef = useRef<HTMLButtonElement>(null);

  function close() {
    onOpen(false);
    chipRef.current?.focus();
  }

  // Wherever the focus is: a click on the text of the group, or on a button in Safari, takes it to the panel.
  useEffect(() => {
    if (!isOpen) return;
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // The browser would close the whole demo with the same key.
      event.preventDefault();
      close();
    };
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("keydown", closeWithEscape);
    };
  });

  function choose(attribute: Attribute) {
    close();
    if (attribute !== task.attribute && chipRef.current)
      onChoose(attribute, chipRef.current);
  }

  return (
    <>
      <button
        ref={chipRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? groupId : undefined}
        onClick={() => {
          onOpen(!isOpen);
        }}
        className="group relative -mt-1 flex h-12 cursor-pointer items-start gap-1 rounded-lg pt-3"
      >
        <AttributeTag
          attribute={task.attribute}
          name={texts.attributes[task.attribute]}
        />{" "}
        <span className="sr-only">{texts.changeAttribute(task.text)}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-1 size-3 flex-none fill-none stroke-current text-muted-foreground group-hover:text-foreground"
        >
          <path d={isOpen ? "M4 10L8 6L12 10" : "M4 6L8 10L12 6"} />
        </svg>
      </button>
      {isOpen && (
        <div
          id={groupId}
          role="group"
          aria-labelledby={labelId}
          className="flex w-full flex-col gap-2 pb-1"
        >
          <p id={labelId} className="text-sm text-muted-foreground">
            {TODAY_TEXTS[locale].attributeGroup}
          </p>
          <div className="flex flex-wrap gap-2">
            {ATTRIBUTES.map((attribute) => (
              <button
                key={attribute}
                type="button"
                aria-pressed={attribute === task.attribute}
                onClick={() => {
                  choose(attribute);
                }}
                className="relative min-h-11 cursor-pointer rounded-full border border-brand-outline px-3 text-sm font-semibold hover:border-foreground aria-pressed:border-product-button aria-pressed:bg-product-button aria-pressed:text-on-product aria-pressed:forced-selected"
              >
                {texts.attributes[attribute]}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
