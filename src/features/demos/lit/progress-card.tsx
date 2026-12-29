import type { ReactNode } from "react";
import { ProgressBar } from "../progress-bar";
import { RollingNumber } from "../rolling-number";
import { EnergyBolt, RestMoon, StreakFlame } from "./lit-icons";
import { readStreak } from "./lit-mode";
import { ENERGY_MAX, readEnergy, readToday } from "./lit-progress";
import { LEVEL_XP, readScore } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";

const CARD_TEXTS = {
  en: { label: "Your progress", energy: "Energy", rests: "Rest days kept" },
  pt: { label: "Seu progresso", energy: "Energia", rests: "Folgas guardadas" },
};

const ICON = "size-4 flex-none fill-product";

type StatProps = Readonly<{
  name: string;
  icon?: ReactNode;
  children: ReactNode;
}>;

function Stat({ name, icon, children }: StatProps) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {icon}
        {name}
      </dt>
      <dd className="text-lg font-semibold">{children}</dd>
    </div>
  );
}

// Only in the showcase of the landing, until it shows the new Today (spec 015, AC-26).
export function ProgressCard({ locale, state }: LitStateProps) {
  const texts = LIT_TEXTS[locale];
  const card = CARD_TEXTS[locale];
  const { mode } = state.pace;
  const { level, xp } = readScore(state.tasks);
  const { days, restsKept } = readStreak(readToday(state));

  return (
    <section
      aria-label={card.label}
      className="@container rounded-3xl border border-border bg-card product-light"
    >
      <div className="flex flex-col gap-4 p-3 @sm:p-4 @3xl:gap-5 @3xl:p-6">
        <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-brand text-lg font-extrabold @3xl:text-heading">
              {texts.level} <RollingNumber value={level} />
            </span>
            <span className="font-semibold">
              <RollingNumber value={xp} />
              {` / ${String(LEVEL_XP)} XP`}
            </span>
          </p>
          <ProgressBar percent={xp} />
        </div>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 @min-[13rem]:grid-cols-2 @xl:grid-cols-4">
          <Stat name={card.energy} icon={<EnergyBolt className={ICON} />}>
            <RollingNumber value={readEnergy(state.tasks)} />
            {` / ${String(ENERGY_MAX)}`}
          </Stat>
          <Stat name={texts.streak} icon={<StreakFlame className={ICON} />}>
            <RollingNumber value={days} />
            {` ${texts.days}`}
          </Stat>
          <Stat name={card.rests} icon={<RestMoon className={ICON} />}>
            <RollingNumber value={restsKept} />
          </Stat>
          <Stat name={texts.mode}>{texts.modes[mode]}</Stat>
        </dl>
      </div>
    </section>
  );
}
