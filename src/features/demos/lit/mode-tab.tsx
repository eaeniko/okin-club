import { useState } from "react";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { chooseMode, type Mode, type Pace } from "./lit-mode";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { MODE_TEXTS } from "./mode-texts";

const MODES = ["relaxed", "challenge"] as const;

type PaceProps = DemoProps & Readonly<{ pace: Pace }>;

function readButtonLabel(mode: Mode, { locale, pace }: PaceProps) {
  const texts = MODE_TEXTS[locale];
  if (mode === pace.mode) return texts.current;
  if (mode === "relaxed") return texts.switchNow;
  return pace.isChallengeNext ? texts.marked : texts.fromNextSeason;
}

function readReaction({ locale, pace }: PaceProps): Reaction {
  const texts = MODE_TEXTS[locale];
  const { modes } = LIT_TEXTS[locale];
  if (pace.mode === "challenge")
    return {
      kind: "next",
      gain: modes.relaxed,
      message: texts.switched(modes.relaxed),
    };
  if (pace.isChallengeNext)
    return {
      kind: "undo",
      message: texts.unmarkedResult(modes.challenge, modes.relaxed),
    };
  return {
    kind: "save",
    gain: texts.nextSeason,
    message: texts.markedResult(modes.challenge, modes.relaxed),
  };
}

export function ModeTab({ locale, state, onAct }: LitTabProps) {
  const texts = MODE_TEXTS[locale];
  const { pace } = state;
  const [isBadDay, setIsBadDay] = useState(false);

  return (
    <section
      // The rest of a double click would take back what the first one did.
      onClickCapture={(event) => {
        if (event.detail > 1) event.stopPropagation();
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col items-start gap-4">
        <h3 className="text-xl font-semibold">{texts.title}</h3>
        <p className="max-w-140 text-pretty text-muted-foreground">
          {texts.lead}
        </p>
        <button
          type="button"
          aria-pressed={isBadDay}
          onClick={() => {
            setIsBadDay(!isBadDay);
          }}
          className="min-h-11 cursor-pointer rounded-full border border-brand-outline px-4 py-2 font-medium transition-colors hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:forced-selected"
        >
          {texts.badDayQuestion}
        </button>
      </div>
      <ul className="grid gap-4 @min-[47.5rem]/app:grid-cols-2">
        {MODES.map((mode) => {
          const name = LIT_TEXTS[locale].modes[mode];
          const isCurrent = mode === pace.mode;
          return (
            <li
              key={mode}
              className={`flex flex-col items-start gap-3 rounded-3xl border bg-card p-4 @min-[47.5rem]/app:p-5 ${isCurrent ? "border-product product-light" : "border-border"}`}
            >
              <h4 className="text-lg font-semibold">{name}</h4>
              <p className="text-pretty">{texts.modes[mode].asks}</p>
              {isBadDay && (
                <p className="enter w-full rounded-2xl bg-secondary px-4 py-3 text-pretty">
                  {texts.modes[mode].badDay}
                </p>
              )}
              <div className="mt-auto pt-1">
                <ActionButton
                  label={readButtonLabel(mode, { locale, pace })}
                  subject={name}
                  isOver={isCurrent}
                  onAct={(button) => {
                    onAct(
                      button,
                      { ...state, pace: chooseMode(pace, mode) },
                      readReaction({ locale, pace }),
                    );
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
