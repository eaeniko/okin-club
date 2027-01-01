import type { Locale } from "@/lib/locales";
import {
  FREE_DAYS_MAX,
  readStreak,
  toggleFreeDay,
  WEEK_DAYS,
  type Pace,
  type WeekDay,
} from "./lit-mode";
import { readToday } from "./lit-progress";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { OptionChoices } from "./option-choices";
import { PROFILE_TEXTS } from "./profile-texts";

// "Sat and Sun", in the order of the week and not in the one they were chosen in.
export function nameFreeDays(locale: Locale, { freeDays }: Pace) {
  const { days, noFreeDays } = PROFILE_TEXTS[locale];
  const names = WEEK_DAYS.filter((day) => freeDays.includes(day)).map(
    (day) => days[day].short,
  );
  if (names.length === 0) return noFreeDays;
  const text = new Intl.ListFormat(locale).format(names);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function FreeDays({ locale, state, onAct }: LitTabProps) {
  const texts = PROFILE_TEXTS[locale];
  const { mode, freeDays } = state.pace;

  function toggle(day: WeekDay, button: HTMLButtonElement) {
    const next = { ...state, pace: toggleFreeDay(state.pace, day) };
    const isFree = next.pace.freeDays.includes(day);
    const say = isFree ? texts.becameFree : texts.notFree;
    const { days } = readStreak(readToday(next));
    const { streak, days: unit } = LIT_TEXTS[locale];
    const said = [say(texts.days[day].full)];
    if (days !== readStreak(readToday(state)).days)
      said.push(`${streak}: ${String(days)} ${unit}.`);
    onAct(button, next, {
      kind: isFree ? "save" : "undo",
      message: said.join(" "),
    });
  }

  return (
    <div className="flex flex-col gap-3 text-pretty">
      <p className="text-muted-foreground">
        {texts.freeDaysLead(FREE_DAYS_MAX)}
      </p>
      {mode === "relaxed" && <p>{texts.freeDaysInRelaxed}</p>}
      <OptionChoices
        label={texts.freeDays}
        choices={WEEK_DAYS.map((day) => ({
          value: day,
          name: texts.days[day].full,
        }))}
        chosen={freeDays}
        isFull={freeDays.length >= FREE_DAYS_MAX}
        onChoose={toggle}
      />
    </div>
  );
}
