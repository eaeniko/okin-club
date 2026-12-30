import { Oki } from "@/components/ui/oki";
import { RollingNumber } from "../rolling-number";
import { BELL_TEXTS } from "./bell-texts";
import { LevelBadge } from "./level-badge";
import { BELL_ICON, StreakFlame } from "./lit-icons";
import { readStreak } from "./lit-mode";
import { readToday } from "./lit-progress";
import { readReminders, readScore } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { TODAY_TEXTS } from "./today-texts";

const APP_NAME = "LIT";

// At the top of the app on a phone, and of its menu on a computer.
export function LitBrand() {
  return (
    <p className="flex items-center gap-2.5 @max-[19rem]/app:gap-1.5">
      {/* A pace of its own: another Oki may be on the screen. */}
      <Oki
        costume="lit"
        className="w-9 flex-none @max-[19rem]/app:w-7 [--oki-blink:5.3s]! [--oki-breath:2.1s]!"
      />
      <span
        data-landing-mark
        className="font-brand text-xl leading-tight font-extrabold"
      >
        {APP_NAME}
      </span>
    </p>
  );
}

export function StreakCount({ locale, state }: LitStateProps) {
  const texts = LIT_TEXTS[locale];
  const { days } = readStreak(readToday(state));
  return (
    <p className="flex items-center gap-1.5 font-semibold @max-[22rem]/app:hidden">
      <StreakFlame className="size-5 flex-none fill-streak" />
      <span className="sr-only">{`${texts.streak}: `}</span>
      <RollingNumber value={days} />
      <span className="sr-only">{` ${texts.days}`}</span>
    </p>
  );
}

// Its place is "relative", 44 px on each side.
export function BellDrawing({ hasDot }: Readonly<{ hasDot: boolean }>) {
  return (
    <>
      <span className="size-6">{BELL_ICON}</span>
      {hasDot && (
        <svg
          data-dot
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="absolute top-2 right-2 size-3 fill-product stroke-background stroke-2"
        >
          <circle cx="6" cy="6" r="5" />
        </svg>
      )}
    </>
  );
}

type BellProps = Readonly<{
  // Says how many there are: the dot only says that there is one.
  name: string;
  hasDot: boolean;
  onPress: () => void;
}>;

function Bell({ name, hasDot, onPress }: BellProps) {
  return (
    <button
      type="button"
      aria-label={name}
      onClick={onPress}
      className="relative grid size-11 flex-none cursor-pointer place-items-center rounded-xl transition-colors hover:bg-secondary"
    >
      <BellDrawing hasDot={hasDot} />
    </button>
  );
}

type LitHeaderProps = LitStateProps &
  Readonly<{ onBell: () => void; onProfile: () => void }>;

// Stays at the top while the screen scrolls, on a solid ground (AC-24a). The shadow is that same ground, a little wider: it hides
// the focus line of what goes under it.
export function LitHeader({
  locale,
  state,
  onBell,
  onProfile,
}: LitHeaderProps) {
  const score = readScore(state.tasks);
  const reminders = readReminders(state.tasks).length;

  return (
    <div className="sticky top-0 z-10 flex min-h-14 items-center justify-between gap-1 bg-background shadow-[0.5rem_0_var(--color-background),-0.5rem_0_var(--color-background)] @5xl/app:ml-57 @5xl/app:justify-end">
      <div className="@5xl/app:hidden">
        <LitBrand />
      </div>
      <div className="flex items-center gap-2 @max-[19rem]/app:gap-0">
        <StreakCount locale={locale} state={state} />
        <Bell
          name={BELL_TEXTS[locale].bell(reminders)}
          hasDot={reminders > 0}
          onPress={onBell}
        />
        <LevelBadge
          name={`${LIT_TEXTS[locale].score(score)} ${TODAY_TEXTS[locale].openProfile}`}
          level={score.level}
          xp={score.xp}
          onPress={onProfile}
        />
      </div>
    </div>
  );
}
