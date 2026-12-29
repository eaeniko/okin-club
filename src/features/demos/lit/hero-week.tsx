import type { DemoProps } from "../demo-registry";
import { HERO_TEXTS } from "./hero-texts";
import { RestMoon } from "./lit-icons";
import { TODAY, type DayState } from "./lit-mode";
import { readWeek, type LitState } from "./lit-progress";

const MARKS: Record<DayState, string> = {
  done: "border-product bg-product",
  rest: "border-product",
  open: "border-dashed border-brand-outline",
  free: "border-brand-outline",
  ahead: "border-border",
};

type DayMarkProps = Readonly<{ state: DayState; freeText: string }>;

function DayMark({ state, freeText }: DayMarkProps) {
  return (
    <span
      className={`flex aspect-square w-full max-w-10 items-center justify-center rounded-full border-2 ${MARKS[state]}`}
    >
      {state === "done" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3/5 fill-none stroke-on-product forced-colors:stroke-[CanvasText]"
        >
          <path d="M5.5 10.5L8.7 13.5L14.5 7" />
        </svg>
      )}
      {state === "rest" && <RestMoon className="size-1/2 fill-product" />}
      {state === "free" && (
        <span aria-hidden="true" className="text-xs font-semibold">
          {freeText}
        </span>
      )}
    </span>
  );
}

type HeroWeekProps = DemoProps & Readonly<{ state: LitState }>;

export function HeroWeek({ locale, state: litState }: HeroWeekProps) {
  const texts = HERO_TEXTS[locale];

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xl font-semibold">{texts.weekTitle}</h3>
      <ol
        aria-label={texts.weekTitle}
        className="grid grid-cols-7 gap-1.5 max-[19rem]:grid-cols-4"
      >
        {readWeek(litState).map(({ day, state }) => {
          const isToday = day === TODAY;
          const { short, full } = texts.days[day];
          const name = isToday ? `${full}, ${texts.today}` : full;
          return (
            <li key={day} className="flex min-w-0 flex-col items-center gap-1">
              <DayMark state={state} freeText={texts.states.free} />
              <span
                aria-hidden="true"
                className={`text-sm ${isToday ? "font-semibold" : "text-muted-foreground"}`}
              >
                {short}
              </span>
              <span className="sr-only">
                {`${name}: ${texts.states[state]}`}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-muted-foreground">{texts.pastRest}</p>
    </section>
  );
}
