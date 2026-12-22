import type { Locale } from "@/lib/locales";
import { ProgressBar } from "../progress-bar";
import { LIT_TEXTS } from "./lit-texts";

const ATTRIBUTES = [
  { id: "strength", points: 40 },
  { id: "intelligence", points: 80 },
  { id: "vigor", points: 60 },
  { id: "focus", points: 20 },
] as const;
const TASKS = [
  { id: "read", attribute: "intelligence", isDone: true },
  { id: "run", attribute: "vigor", isDone: true },
  { id: "bills", attribute: "focus", isDone: false },
  { id: "train", attribute: "strength", isDone: false },
] as const;

function CheckBox({ isChecked }: Readonly<{ isChecked: boolean }>) {
  return (
    <svg viewBox="0 0 20 20" className="size-5 flex-none fill-none">
      <rect
        x="1"
        y="1"
        width="18"
        height="18"
        rx="5"
        strokeWidth="1.8"
        className={
          isChecked ? "fill-product stroke-product" : "stroke-brand-outline"
        }
      />
      {isChecked && (
        <path
          d="M5.5 10.5L8.7 13.5L14.5 7"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-on-product"
        />
      )}
    </svg>
  );
}

export function LitShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = LIT_TEXTS[locale];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap justify-between gap-x-3">
          <span className="font-semibold">{texts.level} 4</span>
          <span className="text-muted-foreground">60 / 100 XP</span>
        </p>
        <ProgressBar percent={60} />
      </div>
      <div className="grid gap-x-4 gap-y-3 rounded-2xl border border-border bg-card p-3 @min-[15rem]:grid-cols-2 @lg:grid-cols-4">
        {ATTRIBUTES.map(({ id, points }) => (
          <div key={id} className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">
              {texts.attributes[id]}
            </span>
            <ProgressBar percent={points} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex-auto rounded-xl border border-brand-outline px-3 py-2.5">
          {texts.example}
        </span>
        <span className="rounded-xl bg-product px-4 py-2.5 font-semibold text-on-product">
          {texts.add}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {TASKS.map(({ id, attribute, isDone }) => (
          <div
            key={id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5 @max-[15rem]:gap-2 @max-[15rem]:px-2"
          >
            <CheckBox isChecked={isDone} />
            <span
              className={`min-w-0 flex-1 ${isDone ? "text-muted-foreground line-through" : ""}`}
            >
              {texts.tasks[id]}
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
