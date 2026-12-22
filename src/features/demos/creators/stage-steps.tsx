import type { DemoProps } from "../demo-registry";
import { STAGES, type Stage } from "./creators-state";
import { CREATORS_TEXTS } from "./creators-texts";

type StageStepsProps = DemoProps & Readonly<{ stage: Stage }>;

export function StageSteps({ locale, stage }: StageStepsProps) {
  const current = STAGES.indexOf(stage);

  return (
    <div className="flex flex-col gap-2">
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {STAGES.map((step, position) => (
          <span
            key={step}
            className={`h-2 rounded-full transition-colors ${position <= current ? "bg-product" : "bg-secondary"}`}
          />
        ))}
      </div>
      <span className="text-sm font-semibold text-product-text">
        {`${CREATORS_TEXTS[locale].stages[stage]} · ${String(current + 1)}/${String(STAGES.length)}`}
      </span>
    </div>
  );
}
