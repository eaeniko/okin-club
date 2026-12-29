import type { Locale } from "@/lib/locales";
import { CheckBox } from "./check-box";
import { ProgressCard } from "./progress-card";
import { START_PACE } from "./lit-mode";
import { createTasks } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

// In its field.
const EXAMPLES = { en: "Study English", pt: "Estudar inglês" };

export function LitShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = LIT_TEXTS[locale];
  const tasks = createTasks(texts.tasks, texts.subtasks);

  return (
    <div className="flex flex-col gap-4">
      <ProgressCard locale={locale} state={{ tasks, pace: START_PACE }} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex-auto rounded-xl border border-brand-outline px-3 py-2.5">
          {EXAMPLES[locale]}
        </span>
        <span className="rounded-xl bg-product-button px-4 py-2.5 font-semibold text-on-product">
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
