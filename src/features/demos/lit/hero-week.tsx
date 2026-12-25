import type { DemoProps } from "../demo-registry";
import { HERO_TEXTS } from "./hero-texts";
import { RestMoon } from "./lit-icons";
import type { DayState } from "./lit-mode";

// Written down, never read from the clock: the demo is the same on any date.
const PAST_DAYS = [
  { day: "monday", state: "done" },
  { day: "tuesday", state: "done" },
  { day: "wednesday", state: "rest" },
  { day: "thursday", state: "done" },
  { day: "friday", state: "done" },
  { day: "saturday", state: "done" },
] as const;
const TODAY = "sunday";

export type WeekDay = (typeof PAST_DAYS)[number]["day"] | typeof TODAY;

const MARKS: Record<DayState, string> = {
  done: "border-product bg-product",
  rest: "border-product",
  open: "border-dashed border-brand-outline",
};

function DayMark({ state }: Readonly<{ state: DayState }>) {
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
    </span>
  );
}

type HeroWeekProps = DemoProps & Readonly<{ todayState: DayState }>;

export function HeroWeek({ locale, todayState }: HeroWeekProps) {
  const texts = HERO_TEXTS[locale];
  const days: readonly Readonly<{ day: WeekDay; state: DayState }>[] = [
    ...PAST_DAYS,
    { day: TODAY, state: todayState },
  ];

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xl font-semibold">{texts.weekTitle}</h3>
      <ol
        aria-label={texts.weekTitle}
        className="grid grid-cols-7 gap-1.5 max-[19rem]:grid-cols-4"
      >
        {days.map(({ day, state }) => {
          const isToday = day === TODAY;
          const { short, full } = texts.days[day];
          const name = isToday ? `${full}, ${texts.today}` : full;
          return (
            <li key={day} className="flex min-w-0 flex-col items-center gap-1">
              <DayMark state={state} />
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
