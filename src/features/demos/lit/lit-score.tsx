import type { DemoProps } from "../demo-registry";
import { ProgressBar } from "../progress-bar";
import { ATTRIBUTES } from "./guess-attribute";
import { LEVEL_XP, readScore, type LitTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

type LitScoreProps = DemoProps & Readonly<{ tasks: readonly LitTask[] }>;

export function LitScore({ locale, tasks }: LitScoreProps) {
  const texts = LIT_TEXTS[locale];
  const { level, xp, attributes } = readScore(tasks);

  return (
    <section className="product-light flex flex-col gap-5 rounded-3xl border border-border bg-card p-4 scene:p-6">
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-brand text-xl font-extrabold scene:text-heading">
            {`${texts.level} ${String(level)}`}
          </span>
          <span className="font-semibold">{`${String(xp)} / ${String(LEVEL_XP)} XP`}</span>
        </p>
        <ProgressBar percent={xp} />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 max-[19rem]:grid-cols-1 scene:grid-cols-4 scene:gap-x-6">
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
