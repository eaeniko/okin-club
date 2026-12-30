"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { DemoProps } from "../demo-registry";
import { ProgressBar } from "../progress-bar";
import {
  advance,
  CREATOR_LEVEL_XP,
  INITIAL_VIDEOS,
  PUBLISHING_XP,
  readCreatorScore,
  STAGES,
  type VideoId,
} from "./creators-state";
import { CREATORS_TEXTS } from "./creators-texts";
import { VideoBoard } from "./video-board";

// What the stage needs around the demo, in the same download (demo-registry.ts).
export { ReactionLayer } from "@/components/ui/reaction-layer";
export { DemoLanding } from "../demo-landing";

export default function CreatorsDemo({ locale }: DemoProps) {
  const texts = CREATORS_TEXTS[locale];
  const react = useReaction();
  const [state, setState] = useState(INITIAL_VIDEOS);
  const { level, xp } = readCreatorScore(state);

  function advanceVideo(videoId: VideoId, button: HTMLButtonElement) {
    const next = advance(state, videoId);
    setState(next);
    const stage = next[videoId];
    const video = texts.videos[videoId];
    if (stage === "published") {
      react(button, {
        kind: "unlock",
        gain: `+${String(PUBLISHING_XP)} XP`,
        message: `${texts.published(video)} ${texts.score(readCreatorScore(next))}`,
      });
      return;
    }
    const name = texts.stages[stage];
    react(button, {
      kind: "next",
      gain: name,
      message: texts.moved(video, name, STAGES.indexOf(stage) + 1),
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="product-light flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 scene:p-6">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-brand text-xl font-extrabold max-[19rem]:text-sm scene:text-heading">
            {`${texts.level} ${String(level)}`}
          </span>
          <span className="font-semibold">
            {`${String(xp)} / ${String(CREATOR_LEVEL_XP)} XP`}
          </span>
        </p>
        <ProgressBar percent={(xp / CREATOR_LEVEL_XP) * 100} />
      </section>
      <section className="flex flex-col gap-4">
        <h3 className="text-xl font-semibold">{texts.videosTitle}</h3>
        <VideoBoard locale={locale} state={state} onAdvance={advanceVideo} />
      </section>
    </div>
  );
}
