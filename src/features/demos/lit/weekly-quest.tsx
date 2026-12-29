import type { DemoProps } from "../demo-registry";
import { percentOf } from "../percent-of";
import { ProgressBar } from "../progress-bar";
import { RollingNumber } from "../rolling-number";
import { QUEST_PAGES, readQuestPages } from "./lit-progress";
import type { LitTask } from "./lit-state";
import { TODAY_TEXTS } from "./today-texts";

type WeeklyQuestProps = DemoProps & Readonly<{ tasks: readonly LitTask[] }>;

export function WeeklyQuest({ locale, tasks }: WeeklyQuestProps) {
  const { title, name, pages } = TODAY_TEXTS[locale].quest;
  const pagesRead = readQuestPages(tasks);

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 @min-[47.5rem]/app:p-5">
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span>{name}</span>
        <span className="font-semibold">
          <RollingNumber value={pagesRead} />
          {`/${String(QUEST_PAGES)} ${pages}`}
        </span>
      </p>
      <ProgressBar percent={percentOf(pagesRead, QUEST_PAGES)} />
    </section>
  );
}
