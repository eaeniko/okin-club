import { Fragment, useState, type ReactNode } from "react";
import {
  AnswerWords,
  OfferButton,
  OkiMessage,
  type TalkProps,
} from "./assistant-answer";
import { askPhrase, PHRASES } from "./assistant-replies";
import { ASSISTANT_TEXTS } from "./assistant-texts";
import { LIT_TEXTS } from "./lit-texts";
import { ScreenTitle } from "./screen-title";

// A message of the person, said or still to choose.
const OWN_MESSAGE =
  "ml-[12cqi] max-w-md self-end rounded-2xl rounded-br-md px-4";

// Ready answers to ready phrases, as a talk: no field, no microphone and no model behind it (P-044).
export function AssistantScreen({
  create,
  ...props
}: TalkProps & Readonly<{ create: ReactNode }>) {
  const { locale, state, talk, onTalk } = props;
  const texts = ASSISTANT_TEXTS[locale];
  const title = LIT_TEXTS[locale].tabs.assistant;
  // The answers from before the screen opened are not new.
  const [earlier] = useState(talk.length);
  const choices = PHRASES.filter((id) =>
    talk.every(({ phrase }) => phrase !== id),
  );

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle title={title} tag={texts.planned} create={create} />
      {/* Only this moves when the screen changes: the create button would float in the wrong place. */}
      <div className="enter flex flex-col gap-4">
        <ul aria-label={title} className="flex flex-col gap-4">
          <OkiMessage locale={locale} isNewest={talk.length === 0}>
            {texts.invite}
          </OkiMessage>
          {talk.map((turn, index) => {
            const { phrase, isAdded } = turn;
            const isNew = index >= earlier;
            return (
              <Fragment key={phrase}>
                <li
                  className={`${isNew ? "enter" : ""} bg-secondary py-3 ${OWN_MESSAGE}`}
                >
                  <span className="sr-only">{texts.person}</span>{" "}
                  {texts.phrases[phrase]}
                </li>
                <OkiMessage
                  locale={locale}
                  isNewest={index === talk.length - 1}
                  isNew={isNew}
                  offer={
                    phrase !== "first" && (
                      <OfferButton
                        {...props}
                        phrase={phrase}
                        isAdded={isAdded}
                      />
                    )
                  }
                >
                  <AnswerWords locale={locale} turn={turn} />
                </OkiMessage>
              </Fragment>
            );
          })}
        </ul>
        {choices.length > 0 && (
          <div
            role="group"
            aria-label={texts.invite}
            className="flex flex-col gap-2"
          >
            {choices.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => {
                  onTalk(askPhrase(talk, phrase, state.tasks));
                }}
                className={`min-h-11 cursor-pointer border border-brand-outline py-2 text-left font-medium transition-colors hover:bg-secondary ${OWN_MESSAGE}`}
              >
                {texts.phrases[phrase]}
              </button>
            ))}
          </div>
        )}
        {/* Only a drawing of the place to write that is to come. */}
        <p className="cursor-default rounded-2xl border border-dashed border-brand-outline px-4 py-3 text-muted-foreground">
          {texts.soon}
        </p>
        <p className="max-w-140 text-sm text-pretty text-muted-foreground">
          {texts.note}
        </p>
      </div>
    </div>
  );
}
