import type { ReactNode } from "react";
import { Oki } from "@/components/ui/oki";
import type { Locale } from "@/lib/locales";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import {
  acceptOffer,
  INTERNET_REMINDER,
  type OfferPhrase,
  type Talk,
  type Turn,
} from "./assistant-replies";
import { ASSISTANT_TEXTS } from "./assistant-texts";
import { guessAttribute } from "./guess-attribute";
import { addAssistantTasks } from "./lit-state";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";

export type TalkProps = LitTabProps &
  Readonly<{ talk: Talk; onTalk: (talk: Talk) => void }>;

// What was pressed left the choices, so a new answer takes the focus, clear of what floats, and a screen reader says it.
function showAnswer(answer: HTMLElement | null) {
  answer?.querySelector("p")?.focus();
  // Whole, with the button under the words.
  answer?.scrollIntoView({ block: "nearest" });
}

type OkiMessageProps = DemoProps &
  Readonly<{
    // The Oki stands only beside the newest one: a few of them on a screen would be too many.
    isNewest: boolean;
    // Said now, and not before the screen opened.
    isNew?: boolean;
    // Under the words.
    offer?: ReactNode;
    children: ReactNode;
  }>;

export function OkiMessage({
  locale,
  isNewest,
  isNew = false,
  offer,
  children,
}: OkiMessageProps) {
  return (
    <li
      ref={isNew ? showAnswer : undefined}
      className={`flex items-end gap-2 ${isNew ? "enter" : ""}`}
    >
      <span className="w-10 flex-none @max-[19rem]/app:hidden">
        {/* Not in step with the Oki of the header. */}
        {isNewest && (
          <Oki
            costume="lit"
            className="[--oki-blink:4.7s]! [--oki-breath:2.5s]!"
          />
        )}
      </span>
      <div className="flex max-w-md min-w-0 flex-col items-start gap-3 rounded-2xl rounded-bl-md bg-card px-4 py-3">
        <p tabIndex={-1} className="rounded-lg wrap-anywhere">
          <span className="sr-only">{ASSISTANT_TEXTS[locale].oki}</span>{" "}
          {children}
        </p>
        {offer}
      </div>
    </li>
  );
}

const nameAttribute = (locale: Locale, task: string) =>
  LIT_TEXTS[locale].attributes[guessAttribute(task)];

export function AnswerWords({
  locale,
  turn: { phrase, firstTask, hasTasksToday },
}: DemoProps & Readonly<{ turn: Turn }>) {
  const { offers, start, why, allDone, noTasks } = ASSISTANT_TEXTS[locale];
  if (phrase === "first") {
    if (!firstTask) return <>{hasTasksToday ? allDone : noTasks}</>;
    return (
      <>
        {start} <strong className="font-semibold">{firstTask.text}</strong>:{" "}
        {why(firstTask.reminder)}
      </>
    );
  }
  const { found, tasks, question } = offers[phrase];
  return (
    <>
      {found}{" "}
      {new Intl.ListFormat(locale)
        .formatToParts(tasks)
        .map(({ type, value }) =>
          type === "element"
            ? [
                <strong key={value} className="font-semibold">
                  {value}
                </strong>,
                ` (${nameAttribute(locale, value)})`,
              ]
            : value,
        )}
      {question}
    </>
  );
}

// Once only: after it, the button says that the tasks are on the list.
export function OfferButton({
  locale,
  state,
  onAct,
  talk,
  onTalk,
  phrase,
  isAdded,
}: TalkProps & Readonly<{ phrase: OfferPhrase; isAdded: boolean }>) {
  const { tasks, add, added } = ASSISTANT_TEXTS[locale].offers[phrase];

  function addTasks(button: HTMLButtonElement) {
    const reminder = phrase === "internet" ? INTERNET_REMINDER : null;
    onTalk(acceptOffer(talk, phrase));
    onAct(
      button,
      { ...state, tasks: addAssistantTasks(state.tasks, tasks, reminder) },
      {
        kind: "save",
        gain: `+${String(tasks.length)}`,
        message: tasks
          .map((task) =>
            LIT_TEXTS[locale].added(task, nameAttribute(locale, task)),
          )
          .join(" "),
      },
    );
  }

  return (
    <ActionButton
      label={isAdded ? added : add}
      isOver={isAdded}
      onAct={addTasks}
    />
  );
}
