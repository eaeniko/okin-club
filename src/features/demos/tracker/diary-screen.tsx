import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { percentOf } from "../percent-of";
import { ProgressBar } from "../progress-bar";
import {
  BOOK_ID,
  BOOK_PAGES,
  isBookOver,
  PAST_ENTRIES,
  type Diary,
} from "./diary-state";
import { DIARY_TEXTS } from "./diary-texts";
import { StarRating, StillStars } from "./star-rating";
import { TitleCover } from "./title-cover";
import { findTitle } from "./tracker-state";

type DiaryScreenProps = DemoProps &
  Readonly<{
    diary: Diary;
    onRead: (button: HTMLButtonElement) => void;
    onRate: (stars: number, button: HTMLButtonElement) => void;
  }>;

export function DiaryScreen({
  locale,
  diary,
  onRead,
  onRate,
}: DiaryScreenProps) {
  const texts = DIARY_TEXTS[locale];
  const book = findTitle(BOOK_ID);
  const isOver = isBookOver(diary);

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <section className="flex min-w-0 flex-col gap-4">
        <h3 className="text-xl font-semibold">{texts.reading}</h3>
        <div className="flex gap-5 rounded-3xl border border-product bg-card p-5 max-[19rem]:flex-col">
          <TitleCover
            title={book}
            className="aspect-2/3 w-28 flex-none self-start rounded-lg scene:w-40"
          />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
            <h4 className="text-2xl leading-tight font-semibold">
              {book.names[locale]}
            </h4>
            <p className="text-muted-foreground">
              {isOver ? texts.bookOver : texts.pages(diary.page, BOOK_PAGES)}
            </p>
            <ProgressBar percent={percentOf(diary.page, BOOK_PAGES)} />
            <StarRating
              label={texts.yourStars}
              stars={diary.stars}
              nameOf={texts.stars}
              onRate={onRate}
            />
            <ActionButton
              label={isOver ? texts.finished : texts.readChapter}
              subject={book.names[locale]}
              isOver={isOver}
              onAct={onRead}
            />
          </div>
        </div>
      </section>
      <section className="flex min-w-0 flex-col gap-4">
        <h3 className="text-xl font-semibold">{texts.before}</h3>
        <ul className="flex flex-col gap-2">
          {PAST_ENTRIES.map(({ id, stars }) => {
            const title = findTitle(id);
            const { when, note } = texts.past[id];
            return (
              <li
                key={id}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-3"
              >
                <TitleCover
                  title={title}
                  className="h-20 w-14 flex-none rounded-lg"
                />
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm text-muted-foreground">{when}</p>
                  <h4 className="leading-snug font-semibold">
                    {title.names[locale]}
                  </h4>
                  <p className="text-sm">{note}</p>
                  <StillStars stars={stars} name={texts.stars(stars)} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
