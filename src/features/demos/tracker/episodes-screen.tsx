import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { percentOf } from "../percent-of";
import { ProgressBar } from "../progress-bar";
import {
  isSeasonOver,
  isWatching,
  SEASONS,
  type Diary,
  type SeriesId,
} from "./diary-state";
import { DIARY_TEXTS } from "./diary-texts";
import { TitleCover } from "./title-cover";
import { findTitle } from "./tracker-state";

type EpisodesScreenProps = DemoProps &
  Readonly<{
    diary: Diary;
    onWatch: (series: SeriesId, button: HTMLButtonElement) => void;
  }>;

export function EpisodesScreen({
  locale,
  diary,
  onWatch,
}: EpisodesScreenProps) {
  const texts = DIARY_TEXTS[locale];

  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {SEASONS.map(({ id, season, episodes }) => {
        const title = findTitle(id);
        const name = title.names[locale];
        const isOver = isSeasonOver(diary, id);
        const unfinished = isWatching(diary, id)
          ? texts.watching
          : texts.wanted;
        return (
          <li
            key={id}
            className={`flex gap-4 rounded-3xl border bg-card p-4 ${isOver ? "border-product" : "border-border"}`}
          >
            <TitleCover
              title={title}
              className="h-36 w-24 flex-none rounded-lg max-[19rem]:hidden"
            />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
              <p className="text-sm font-semibold text-product-text">
                {isOver ? texts.finished : unfinished}
              </p>
              <div>
                <h3 className="text-lg leading-snug font-semibold">{name}</h3>
                <p className="text-sm text-muted-foreground">
                  {texts.season(season)}
                </p>
              </div>
              <ProgressBar percent={percentOf(diary.episodes[id], episodes)} />
              <p className="text-sm">
                {texts.episodes(diary.episodes[id], episodes)}
              </p>
              <ActionButton
                label={isOver ? texts.finished : texts.watchEpisode}
                subject={name}
                isOver={isOver}
                onAct={(button) => {
                  onWatch(id, button);
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
