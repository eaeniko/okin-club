import { Oki } from "@/components/ui/oki";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { guessAttribute } from "./guess-attribute";
import { LIT_TEXTS } from "./lit-texts";
import { TODAY_TEXTS } from "./today-texts";

type PlannedAssistantProps = DemoProps &
  Readonly<{
    isAdded: boolean;
    onAdd: (
      tasks: readonly [string, string],
      button: HTMLButtonElement,
    ) => void;
  }>;

// A fixed example of what is planned: no field, no microphone and no model behind it (P-044).
export function PlannedAssistant({
  locale,
  isAdded,
  onAdd,
}: PlannedAssistantProps) {
  const { attributes } = LIT_TEXTS[locale];
  const texts = TODAY_TEXTS[locale].assistant;
  const [first, second] = texts.tasks;

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 @min-[47.5rem]/app:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-xl font-semibold">{texts.title}</h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium">
          {texts.planned}
        </span>
      </div>
      <p className="ml-6 self-end rounded-2xl rounded-br-md bg-secondary px-4 py-3">
        {texts.sentence}
      </p>
      <div className="flex items-end gap-2">
        {/* Not in step with the Oki on the bar of the demo. */}
        <Oki
          costume="lit"
          className="w-10 flex-none max-[19rem]:hidden [--oki-blink:4.7s]! [--oki-breath:2.5s]!"
        />
        <p className="min-w-0 rounded-2xl rounded-bl-md border border-product/60 px-4 py-3">
          {texts.found} <strong className="font-semibold">{first}</strong>
          {` (${attributes[guessAttribute(first)]}) ${texts.and} `}
          <strong className="font-semibold">{second}</strong>
          {` (${attributes[guessAttribute(second)]}). ${texts.question}`}
        </p>
      </div>
      <div>
        <ActionButton
          label={isAdded ? texts.added : texts.add}
          isOver={isAdded}
          onAct={(button) => {
            onAdd(texts.tasks, button);
          }}
        />
      </div>
      <p className="text-sm text-muted-foreground">{texts.note}</p>
    </section>
  );
}
