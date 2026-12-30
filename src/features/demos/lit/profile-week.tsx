import { BOX_PATH, CheckBox } from "./check-box";
import { RestMoon } from "./lit-icons";
import { TODAY, type DayState } from "./lit-mode";
import { readWeek } from "./lit-progress";
import type { LitStateProps } from "./lit-tab-props";
import { PROFILE_TEXTS } from "./profile-texts";

const DASHES = "2.2 2.2";
const EMPTY = "fill-none stroke-brand-outline";
const MARKS: Record<Exclude<DayState, "done">, string> = {
  rest: "fill-product/15 stroke-product",
  // With no line around it: the word needs all the room.
  free: "fill-secondary stroke-secondary forced-colors:fill-[Canvas] forced-colors:stroke-[Canvas]",
  open: EMPTY,
  ahead: EMPTY,
};

type DayMarkProps = Readonly<{ state: DayState; freeText: string }>;

function DayMark({ state, freeText }: DayMarkProps) {
  if (state === "done") return <CheckBox isChecked />;
  const isDashed = state === "open" || state === "ahead";
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <svg viewBox="0 0 20 20" strokeLinejoin="round" className="size-full">
        <path
          d={BOX_PATH}
          strokeDasharray={isDashed ? DASHES : undefined}
          className={MARKS[state]}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-xs font-medium">
        {state === "rest" && <RestMoon className="size-2/5 fill-product" />}
        {state === "free" && freeText}
      </span>
    </span>
  );
}

export function ProfileWeek({ locale, state: litState }: LitStateProps) {
  const texts = PROFILE_TEXTS[locale];

  return (
    <ol
      aria-label={texts.week}
      className="grid grid-cols-7 gap-1 @max-[19rem]/app:grid-cols-4"
    >
      {readWeek(litState).map(({ day, state }) => {
        const isToday = day === TODAY;
        const { short, full } = texts.days[day];
        const name = isToday ? `${full}, ${texts.today}` : full;
        return (
          <li key={day} className="flex min-w-0 flex-col items-center gap-1">
            <span className="relative aspect-square w-full max-w-11">
              <DayMark state={state} freeText={texts.states.free} />
            </span>
            <span
              aria-hidden="true"
              className={`text-sm ${isToday ? "font-semibold" : "text-muted-foreground"}`}
            >
              {short}
            </span>
            <span className="sr-only">{`${name}: ${texts.states[state]}`}</span>
          </li>
        );
      })}
    </ol>
  );
}
