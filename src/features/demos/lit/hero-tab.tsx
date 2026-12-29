import { Oki } from "@/components/ui/oki";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { ProgressBar } from "../progress-bar";
import { ATTRIBUTES } from "./guess-attribute";
import { HERO_TEXTS } from "./hero-texts";
import { HeroWeek } from "./hero-week";
import { EnergyBolt } from "./lit-icons";
import { readStreak, takeRest } from "./lit-mode";
import {
  ENERGY_MAX,
  readEnergy,
  readToday,
  type LitState,
} from "./lit-progress";
import { readScore, type LitTask } from "./lit-state";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";

function readOkiLine({ locale, state }: DemoProps & { state: LitState }) {
  const texts = HERO_TEXTS[locale];
  if (state.pace.isRestToday) return texts.resting;
  const left = state.tasks.filter(({ isDone }) => !isDone).length;
  if (left === 0) return texts.allDone;
  return left === 1 ? texts.oneLeft : texts.left(left);
}

type TasksProps = DemoProps & Readonly<{ tasks: readonly LitTask[] }>;

function EnergyCard({ locale, tasks }: TasksProps) {
  const texts = HERO_TEXTS[locale];
  const energy = readEnergy(tasks);

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 @min-[47.5rem]/app:p-5">
      <h3 className="text-xl font-semibold">{texts.energyTitle}</h3>
      {/* The header says the number. */}
      <div aria-hidden="true" className="flex gap-2">
        {Array.from({ length: ENERGY_MAX }, (_, index) => (
          <EnergyBolt
            key={index}
            className={`size-7 stroke-product stroke-2 ${index < energy ? "fill-product" : "fill-none opacity-60"}`}
          />
        ))}
      </div>
      <p className="text-muted-foreground">{texts.energy}</p>
    </section>
  );
}

function Attributes({ locale, tasks }: TasksProps) {
  const texts = LIT_TEXTS[locale];
  const { attributes } = readScore(tasks);

  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-xl font-semibold">{texts.attributesTitle}</h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 max-[19rem]:grid-cols-1 @min-[47.5rem]/app:gap-x-6">
        {ATTRIBUTES.map((id) => (
          <div key={id} className="flex flex-col gap-1">
            <dt className="font-semibold">{texts.attributes[id]}</dt>
            <dd className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              <span className="flex flex-wrap justify-between gap-x-2">
                <span>{`${texts.level} ${String(attributes[id].level)}`}</span>
                <span>{`${String(attributes[id].xp)} XP`}</span>
              </span>
              <ProgressBar percent={attributes[id].xp} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function HeroTab({ locale, state, onAct }: LitTabProps) {
  const texts = HERO_TEXTS[locale];
  const { tasks, pace } = state;
  const today = readToday(state);
  const isRestOffered = pace.mode === "challenge" && today !== "done";

  function rest(button: HTMLButtonElement) {
    const next = { ...state, pace: takeRest(pace) };
    const { days, restsKept } = readStreak(readToday(next));
    onAct(button, next, {
      kind: "save",
      gain: `${String(days)} ${LIT_TEXTS[locale].days}`,
      message: texts.restResult(days, restsKept),
    });
  }

  return (
    <div className="grid items-start gap-8 @5xl/app:grid-cols-[2fr_3fr] @5xl/app:gap-12">
      <div className="flex min-w-0 flex-col gap-4">
        <section className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card p-4 text-center product-light @min-[47.5rem]/app:p-5">
          <Oki costume="lit" className="mt-3 w-36 @min-[47.5rem]/app:w-44" />
          {/* The room of two lines: a shorter one does not move the button under the finger. */}
          <p className="flex min-h-14 items-center text-lg font-semibold text-balance">
            {readOkiLine({ locale, state })}
          </p>
          {isRestOffered ? (
            // The room of a button of two lines and its border: on a narrow phone, only one of its two texts needs both lines.
            <div className="min-h-12.5">
              <ActionButton
                label={
                  today === "rest"
                    ? texts.restUsed(readStreak(today).days)
                    : texts.useRest
                }
                isOver={today === "rest"}
                onAct={rest}
              />
            </div>
          ) : (
            <p className="text-muted-foreground">
              {pace.mode === "relaxed" ? texts.relaxedDay : texts.doneDay}
            </p>
          )}
        </section>
        <EnergyCard locale={locale} tasks={tasks} />
      </div>
      <div className="flex min-w-0 flex-col gap-8">
        <HeroWeek locale={locale} state={state} />
        <Attributes locale={locale} tasks={tasks} />
      </div>
    </div>
  );
}
