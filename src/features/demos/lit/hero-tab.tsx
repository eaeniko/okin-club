import { ProgressBar } from "../progress-bar";
import { ATTRIBUTES } from "./guess-attribute";
import { readScore } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";

export function HeroTab({ locale, state }: LitStateProps) {
  const texts = LIT_TEXTS[locale];
  const { attributes } = readScore(state.tasks);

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
