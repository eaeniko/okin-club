import type { Locale } from "@/lib/locales";
import { ProgressBar } from "../progress-bar";
import { CheckBox } from "./check-box";
import { ATTRIBUTES } from "./guess-attribute";
import { createTasks, LEVEL_XP, readScore } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

export function LitShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = LIT_TEXTS[locale];
  const tasks = createTasks(texts.tasks);
  const { level, xp, attributes } = readScore(tasks);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap justify-between gap-x-3">
          <span className="font-semibold">
            {texts.level} {level}
          </span>
          <span className="text-muted-foreground">
            {xp} / {LEVEL_XP} XP
          </span>
        </p>
        <ProgressBar percent={xp} />
      </div>
      <div className="grid gap-x-4 gap-y-3 rounded-2xl border border-border bg-card p-3 @min-[15rem]:grid-cols-2 @lg:grid-cols-4">
        {ATTRIBUTES.map((id) => (
          <div key={id} className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">
              {texts.attributes[id]}
            </span>
            <ProgressBar percent={attributes[id].xp} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex-auto rounded-xl border border-brand-outline px-3 py-2.5">
          {texts.examples[0]}
        </span>
        <span className="rounded-xl bg-product px-4 py-2.5 font-semibold text-on-product">
          {texts.add}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {tasks.map(({ id, text, attribute, isDone }) => (
          <div
            key={id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5 @max-[15rem]:gap-2 @max-[15rem]:px-2"
          >
            <span className="size-5 flex-none">
              <CheckBox isChecked={isDone} />
            </span>
            <span
              className={`min-w-0 flex-1 ${isDone ? "text-muted-foreground line-through" : ""}`}
            >
              {text}
            </span>
            <span className="text-xs font-semibold text-product-text @max-[15rem]:hidden">
              {texts.attributes[attribute]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
