import type { DemoProps } from "../demo-registry";
import { percentOf } from "../percent-of";
import { ProgressBar } from "../progress-bar";
import { RollingNumber } from "../rolling-number";
import { QUEST_PAGES, readQuestPages } from "./lit-progress";
import type { LitTask } from "./lit-state";
import { TODAY_TEXTS } from "./today-texts";

type WeeklyQuestProps = DemoProps & Readonly<{ tasks: readonly LitTask[] }>;

// On a phone the bar goes under the words; on a computer all of it is one line (AC-22).
export function WeeklyQuest({ locale, tasks }: WeeklyQuestProps) {
  const { title, name, of } = TODAY_TEXTS[locale].quest;
  const pagesRead = readQuestPages(tasks);

  return (
    <section className="flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-2xl bg-card p-4">
      <div className="flex-1 @5xl/app:flex-none">
        <h4 className="text-xs font-semibold text-product-text">{title}</h4>
        <p className="font-semibold">{name}</p>
      </div>
      <div className="order-last w-full *:h-1.5 @5xl/app:order-none @5xl/app:w-auto @5xl/app:flex-1">
        <ProgressBar percent={percentOf(pagesRead, QUEST_PAGES)} />
      </div>
      <p className="text-muted-foreground">
        <RollingNumber value={pagesRead} />
        {` ${of} ${String(QUEST_PAGES)}`}
      </p>
    </section>
  );
}
