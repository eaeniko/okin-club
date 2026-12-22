import type { Locale } from "@/lib/locales";
import { ProgressBar } from "../progress-bar";
import {
  CREATOR_LEVEL_XP,
  INITIAL_VIDEOS,
  readCreatorScore,
  VIDEO_IDS,
} from "./creators-state";
import { CREATORS_TEXTS } from "./creators-texts";
import { StageSteps } from "./stage-steps";

export function CreatorsShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = CREATORS_TEXTS[locale];
  const { level, xp } = readCreatorScore(INITIAL_VIDEOS);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap justify-between gap-x-3">
          <span className="font-semibold">
            {texts.level} {level}
          </span>
          <span className="text-muted-foreground">
            {xp} / {CREATOR_LEVEL_XP} XP
          </span>
        </p>
        <ProgressBar percent={(xp / CREATOR_LEVEL_XP) * 100} />
      </div>
      {VIDEO_IDS.map((videoId) => (
        <div
          key={videoId}
          className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span className="text-base font-semibold">
              {texts.videos[videoId]}
            </span>
            <span className="rounded-full border border-brand-outline px-3 py-1 text-xs font-semibold">
              {texts.nextStage}
            </span>
          </div>
          <StageSteps locale={locale} stage={INITIAL_VIDEOS[videoId]} />
        </div>
      ))}
    </div>
  );
}
