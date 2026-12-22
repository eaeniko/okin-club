import type { CSSProperties } from "react";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import {
  placeOnBoard,
  STAGES,
  VIDEO_IDS,
  type VideoId,
  type VideosState,
} from "./creators-state";
import { CREATORS_TEXTS } from "./creators-texts";
import { StageSteps } from "./stage-steps";

type VideoBoardProps = DemoProps &
  Readonly<{
    state: VideosState;
    onAdvance: (videoId: VideoId, button: HTMLButtonElement) => void;
  }>;

// Drawn only on a wide screen, behind the cards; each card says its stage in text.
function BoardColumns({
  locale,
  state,
}: Pick<VideoBoardProps, "locale" | "state">) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 hidden grid-cols-4 gap-4 lg:grid"
    >
      {STAGES.map((stage) => (
        <div
          key={stage}
          className="flex justify-between rounded-3xl border border-border bg-card/60 px-5 py-4 font-semibold"
        >
          <span>{CREATORS_TEXTS[locale].stages[stage]}</span>
          <span className="text-muted-foreground">
            {VIDEO_IDS.filter((id) => state[id] === stage).length}
          </span>
        </div>
      ))}
    </div>
  );
}

function boardPlace(state: VideosState, videoId: VideoId) {
  const { column, row } = placeOnBoard(state, videoId);
  return { "--column": column, "--row": row } as CSSProperties;
}

export function VideoBoard({ locale, state, onAdvance }: VideoBoardProps) {
  const texts = CREATORS_TEXTS[locale];

  return (
    <div className="relative">
      <BoardColumns locale={locale} state={state} />
      {/* One list, placed by the grid: a card that moves stays the same element and keeps the focus. */}
      <ul className="relative grid gap-3 lg:grid-cols-4 lg:grid-rows-[repeat(3,minmax(11rem,auto))] lg:gap-x-4 lg:pt-14 lg:pb-3">
        {VIDEO_IDS.map((videoId) => {
          const stage = state[videoId];
          const isPublished = stage === "published";
          return (
            <li
              key={videoId}
              style={boardPlace(state, videoId)}
              className={`flex flex-col gap-3 rounded-2xl border bg-background p-4 lg:col-start-(--column) lg:row-start-(--row) lg:mx-3 ${
                isPublished ? "border-product" : "border-border"
              }`}
            >
              <h4 className="text-lg leading-snug font-semibold">
                {texts.videos[videoId]}
              </h4>
              <div className="mt-auto flex flex-col gap-3">
                <StageSteps locale={locale} stage={stage} />
                <div>
                  <ActionButton
                    label={
                      isPublished ? texts.stages.published : texts.nextStage
                    }
                    subject={texts.videos[videoId]}
                    isOver={isPublished}
                    onAct={(button) => {
                      onAdvance(videoId, button);
                    }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
