import { Oki } from "@/components/ui/oki";
import { RollingNumber } from "../rolling-number";
import { LevelBadge } from "./level-badge";
import { StreakFlame } from "./lit-icons";
import { readStreak } from "./lit-mode";
import { readToday } from "./lit-progress";
import { readScore } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { TODAY_TEXTS } from "./today-texts";

const APP_NAME = "LIT";

// At the top of the app on a phone, and of its menu on a computer.
export function LitBrand() {
  return (
    <p className="flex items-center gap-2.5">
      {/* A pace of its own: another Oki may be on the screen. */}
      <Oki
        costume="lit"
        className="w-9 flex-none [--oki-blink:5.3s]! [--oki-breath:2.1s]!"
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

type LitHeaderProps = LitStateProps & Readonly<{ onProfile: () => void }>;

// Stays at the top while the screen scrolls, on a solid ground (AC-24a). The shadow is that same ground, a little wider: it hides
// the focus line of what goes under it.
export function LitHeader({ locale, state, onProfile }: LitHeaderProps) {
  const texts = LIT_TEXTS[locale];
  const score = readScore(state.tasks);
  const { days } = readStreak(readToday(state));

  return (
    <div className="sticky top-0 z-10 flex min-h-14 items-center justify-between gap-2 bg-background shadow-[0.5rem_0_var(--color-background),-0.5rem_0_var(--color-background)] @5xl/app:ml-57 @5xl/app:justify-end">
      <div className="@5xl/app:hidden">
        <LitBrand />
      </div>
      <div className="flex items-center gap-4">
        <p className="flex items-center gap-1.5 font-semibold @max-[22rem]/app:hidden">
          <StreakFlame className="size-5 flex-none fill-streak" />
          <span className="sr-only">{`${texts.streak}: `}</span>
          <RollingNumber value={days} />
          <span className="sr-only">{` ${texts.days}`}</span>
        </p>
        <LevelBadge
          name={`${texts.score(score)} ${TODAY_TEXTS[locale].openProfile}`}
          level={score.level}
          xp={score.xp}
          onPress={onProfile}
        />
      </div>
    </div>
  );
}
