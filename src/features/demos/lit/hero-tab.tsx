import { Oki } from "@/components/ui/oki";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { ProgressBar } from "../progress-bar";
import { ATTRIBUTES } from "./guess-attribute";
import { HERO_TEXTS } from "./hero-texts";
import { HeroWeek } from "./hero-week";
import { EnergyBolt } from "./lit-icons";
import { readStreak, takeRest } from "./lit-mode";
import { ENERGY_MAX, readEnergy, type LitState } from "./lit-progress";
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
    <section className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 scene:p-5">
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
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 max-[19rem]:grid-cols-1 scene:gap-x-6">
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

  function rest(button: HTMLButtonElement) {
    const next = takeRest(pace);
    const { days, restsKept } = readStreak(next);
    onAct(
      button,
      { ...state, pace: next },
      {
        kind: "save",
        gain: `${String(days)} ${LIT_TEXTS[locale].days}`,
        message: texts.restResult(days, restsKept),
      },
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
      <div className="flex min-w-0 flex-col gap-4">
        <section className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card p-4 text-center product-light scene:p-5">
          <Oki costume="lit" className="mt-3 w-36 scene:w-44" />
          <p className="text-lg font-semibold text-balance">
            {readOkiLine({ locale, state })}
          </p>
          {pace.mode === "relaxed" ? (
            <p className="text-muted-foreground">{texts.relaxedDay}</p>
          ) : (
            <ActionButton
              label={pace.isRestToday ? texts.restUsed : texts.useRest}
              isOver={pace.isRestToday}
              onAct={rest}
            />
          )}
        </section>
        <EnergyCard locale={locale} tasks={tasks} />
      </div>
      <div className="flex min-w-0 flex-col gap-8">
        <HeroWeek locale={locale} isRestToday={pace.isRestToday} />
        <Attributes locale={locale} tasks={tasks} />
      </div>
    </div>
  );
}
