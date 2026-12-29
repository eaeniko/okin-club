import type { ReactNode } from "react";
import { Oki } from "@/components/ui/oki";
import { ActionButton } from "../action-button";
import { guessAttribute } from "./guess-attribute";
import { addAssistantTasks, hasAssistantTasks } from "./lit-state";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { ScreenTitle } from "./screen-title";
import { TODAY_TEXTS } from "./today-texts";

const BOTH_ADDED = "+2";

type AssistantScreenProps = LitTabProps & Readonly<{ create: ReactNode }>;

// A fixed example of what is planned, as a talk: no field, no microphone and no model behind it (P-044).
export function AssistantScreen({
  locale,
  state,
  onAct,
  create,
}: AssistantScreenProps) {
  const { tabs, attributes, notes } = LIT_TEXTS[locale];
  const texts = TODAY_TEXTS[locale].assistant;
  const [first, second] = texts.tasks;
  const isAdded = hasAssistantTasks(state.tasks);
  const nameAttribute = (task: string) =>
    `(${attributes[guessAttribute(task)]})`;

  function addBoth(button: HTMLButtonElement) {
    const tasks = addAssistantTasks(state.tasks, texts.tasks);
    onAct(
      button,
      { ...state, tasks },
      {
        kind: "save",
        gain: BOTH_ADDED,
        message: texts.result(
          `${first} ${nameAttribute(first)}`,
          `${second} ${nameAttribute(second)}`,
        ),
      },
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle title={tabs.assistant} tag={texts.planned} create={create} />
      {/* Only this moves when the screen changes: the create button would float in the wrong place. */}
      <div className="enter flex flex-col gap-6">
        <ul aria-label={tabs.assistant} className="flex flex-col gap-4">
          <li className="ml-8 max-w-md self-end rounded-2xl rounded-br-md bg-secondary px-4 py-3">
            <span className="sr-only">{texts.person}</span> {notes.errands}
          </li>
          <li className="flex items-end gap-2">
            {/* Not in step with the Oki of the header. */}
            <Oki
              costume="lit"
              className="w-10 flex-none @max-[19rem]/app:hidden [--oki-blink:4.7s]! [--oki-breath:2.5s]!"
            />
            <div className="flex max-w-md min-w-0 flex-col items-start gap-3 rounded-2xl rounded-bl-md bg-card px-4 py-3">
              <p>
                <span className="sr-only">{texts.oki}</span> {texts.found}{" "}
                <strong className="font-semibold">{first}</strong>
                {` ${nameAttribute(first)} ${texts.and} `}
                <strong className="font-semibold">{second}</strong>
                {` ${nameAttribute(second)}. ${texts.question}`}
              </p>
              <ActionButton
                label={isAdded ? texts.added : texts.add}
                isOver={isAdded}
                onAct={addBoth}
              />
            </div>
          </li>
        </ul>
        <p className="max-w-140 text-sm text-pretty text-muted-foreground">
          {texts.note}
        </p>
      </div>
    </div>
  );
}
