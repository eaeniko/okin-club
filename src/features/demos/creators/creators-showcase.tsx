import type { Locale } from "@/lib/locales";
import { ProgressBar } from "../progress-bar";
import { CREATORS_TEXTS } from "./creators-texts";

// The stage of each video, in the order of the videos in creators-texts.ts.
const VIDEO_STAGES = [2, 1, 0];

export function CreatorsShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const { level, stages, videos, nextStage } = CREATORS_TEXTS[locale];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap justify-between gap-x-3">
          <span className="font-semibold">{level} 3</span>
          <span className="text-muted-foreground">150 / 200 XP</span>
        </p>
        <ProgressBar percent={75} />
      </div>
      {VIDEO_STAGES.map((currentStage, index) => (
        <div
          key={videos[index]}
          className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span className="text-base font-semibold">{videos[index]}</span>
            <span className="rounded-full border border-brand-outline px-3 py-1 text-xs font-semibold">
              {nextStage}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {stages.map((stage, position) => (
              <span
                key={stage}
                className={`h-2 rounded-full ${position <= currentStage ? "bg-product" : "bg-secondary"}`}
              />
            ))}
          </div>
          <span className="text-xs font-semibold text-product-text">
            {stages[currentStage]} · {currentStage + 1}/{stages.length}
          </span>
        </div>
      ))}
    </div>
  );
}
