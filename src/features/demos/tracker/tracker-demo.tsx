"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import { ChoiceButtons } from "../choice-buttons";
import type { DemoProps } from "../demo-registry";
import { DiaryScreen } from "./diary-screen";
import {
  addEpisode,
  addPages,
  BOOK_ID,
  BOOK_PAGES,
  INITIAL_DIARY,
  isBookOver,
  isSeasonOver,
  countEpisodes,
  type SeriesId,
} from "./diary-state";
import { DIARY_TEXTS, type TrackerScreen } from "./diary-texts";
import { EpisodesScreen } from "./episodes-screen";
import { ProfileScreen } from "./profile-screen";
import { SearchScreen } from "./search-screen";
import { findTitle, INITIAL_SHELF } from "./tracker-state";
import { YearScreen } from "./year-screen";

// What the stage needs around the demo, in the same download (demo-registry.ts).
export { ReactionLayer } from "@/components/ui/reaction-layer";
export { DemoLanding } from "../demo-landing";

const SCREENS: readonly TrackerScreen[] = [
  "search",
  "diary",
  "episodes",
  "profile",
  "year",
];

function useDiary({ locale }: DemoProps) {
  const texts = DIARY_TEXTS[locale];
  const react = useReaction();
  const [diary, setDiary] = useState(INITIAL_DIARY);
  const bookName = findTitle(BOOK_ID).names[locale];

  function read(button: HTMLButtonElement) {
    const next = addPages(diary);
    setDiary(next);
    const progress = `${bookName}: ${texts.pages(next.page, BOOK_PAGES)}.`;
    if (isBookOver(next))
      react(button, {
        kind: "unlock",
        gain: texts.bookOver,
        message: `${progress} ${texts.bookOver}`,
      });
    else
      react(button, {
        kind: "next",
        gain: texts.chapterGain,
        message: progress,
      });
  }

  function rate(stars: number, button: HTMLButtonElement) {
    setDiary({ ...diary, stars });
    react(button, {
      kind: "save",
      gain: texts.stars(stars),
      message: `${bookName}: ${texts.stars(stars)}.`,
    });
  }

  function watch(series: SeriesId, button: HTMLButtonElement) {
    const next = addEpisode(diary, series);
    setDiary(next);
    const total = countEpisodes(series);
    const progress = `${findTitle(series).names[locale]}: ${texts.episodes(next.episodes[series], total)}.`;
    if (isSeasonOver(next, series))
      react(button, {
        kind: "unlock",
        gain: texts.seasonOver,
        message: `${progress} ${texts.seasonOver}`,
      });
    else
      react(button, {
        kind: "complete",
        gain: texts.episodeGain,
        message: progress,
      });
  }

  return { diary, read, rate, watch };
}

export default function TrackerDemo({ locale }: DemoProps) {
  const texts = DIARY_TEXTS[locale];
  const [screen, setScreen] = useState<TrackerScreen>("search");
  const [shelf, setShelf] = useState(INITIAL_SHELF);
  const { diary, read, rate, watch } = useDiary({ locale });

  return (
    <div className="flex flex-col gap-8">
      <ChoiceButtons
        label={texts.screensLabel}
        choices={SCREENS}
        names={texts.screens}
        chosen={screen}
        onChoose={setScreen}
      />
      {/* Hidden, not removed: the examples type themselves only once, and what was written stays. */}
      <div hidden={screen !== "search"}>
        <SearchScreen locale={locale} shelf={shelf} onShelfChange={setShelf} />
      </div>
      {screen !== "search" && (
        <div key={screen} className="enter">
          {screen === "diary" && (
            <DiaryScreen
              locale={locale}
              diary={diary}
              onRead={read}
              onRate={rate}
            />
          )}
          {screen === "episodes" && (
            <EpisodesScreen locale={locale} diary={diary} onWatch={watch} />
          )}
          {screen === "profile" && <ProfileScreen locale={locale} />}
          {screen === "year" && <YearScreen locale={locale} diary={diary} />}
        </div>
      )}
    </div>
  );
}
