import { LANGUAGE_TAGS } from "@/lib/locales";
import type { DemoProps } from "../demo-registry";
import { yearTotals, type Diary } from "./diary-state";
import { DIARY_TEXTS } from "./diary-texts";
import type { TitleKind } from "./tracker-state";

const KINDS: readonly TitleKind[] = ["book", "film", "game", "series"];
// Titles finished in each month, from January.
const MONTHS = [5, 3, 6, 4, 7, 5, 11, 6, 4, 5, 3, 2] as const;
const MOST_IN_A_MONTH = Math.max(...MONTHS);
// Any year: only the names of its months are read.
const SOME_YEAR = 2026;

function monthName(tag: string, month: number, style: "long" | "narrow") {
  return new Date(SOME_YEAR, month).toLocaleDateString(tag, { month: style });
}

export function YearScreen({
  locale,
  diary,
}: DemoProps & Readonly<{ diary: Diary }>) {
  const texts = DIARY_TEXTS[locale];
  const totals = yearTotals(diary);
  const tag = LANGUAGE_TAGS[locale];

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h3 className="text-xl font-semibold">{texts.yearTitle}</h3>
        <ul className="grid grid-cols-2 gap-3 max-[19rem]:grid-cols-1 lg:grid-cols-4">
          {KINDS.map((kind) => (
            <li
              key={kind}
              className="flex flex-col rounded-3xl border border-border bg-card p-5"
            >
              <span className="font-brand text-4xl font-extrabold text-product-text">
                {totals[kind]}
              </span>{" "}
              <span className="text-lg">{texts.totals[kind]}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-4">
        <h3 className="text-xl font-semibold">{texts.monthsTitle}</h3>
        <ol className="flex items-end gap-1 rounded-3xl border border-border bg-card p-4 max-[19rem]:gap-px max-[19rem]:p-2 scene:gap-3 scene:p-6">
          {MONTHS.map((count, month) => (
            <li
              key={monthName(tag, month, "long")}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 text-sm max-[19rem]:text-xs"
            >
              <span className="sr-only">{monthName(tag, month, "long")}</span>
              <span>{count}</span>
              <svg
                aria-hidden="true"
                viewBox={`0 0 1 ${String(MOST_IN_A_MONTH)}`}
                preserveAspectRatio="none"
                className="h-36 w-full"
              >
                <rect
                  y={MOST_IN_A_MONTH - count}
                  width="1"
                  height={count}
                  className="fill-product"
                />
              </svg>
              <span aria-hidden="true" className="text-muted-foreground">
                {monthName(tag, month, "narrow")}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
