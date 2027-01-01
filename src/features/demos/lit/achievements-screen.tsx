import { useEffect, useRef, type ReactNode } from "react";
import { AchievementBadge } from "./achievement-badge";
import { ACHIEVEMENTS_TEXTS } from "./achievements-texts";
import { CHEVRON_ICON } from "./lit-icons";
import {
  ACHIEVEMENTS,
  countAchievements,
  readAchievements,
  readRarity,
} from "./lit-progress";
import type { LitStateProps } from "./lit-tab-props";
import { ScreenTitle } from "./screen-title";
import { TODAY_TEXTS } from "./today-texts";

type AchievementsScreenProps = LitStateProps &
  Readonly<{ onBack: () => void; create: ReactNode }>;

// Not one of the navigation: it opens from the profile, over the screen the person was on.
export function AchievementsScreen({
  locale,
  state,
  onBack,
  create,
}: AchievementsScreenProps) {
  const texts = ACHIEVEMENTS_TEXTS[locale];
  const earned = readAchievements(state);
  const screenRef = useRef<HTMLDivElement>(null);

  // What was pressed went away with the profile.
  useEffect(() => {
    screenRef.current
      ?.querySelector<HTMLElement>("[data-screen-title]")
      ?.focus();
  }, []);

  return (
    <div ref={screenRef} className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onBack}
        className="relative -ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 self-start rounded-xl px-2 text-left font-medium text-muted-foreground transition-colors hover:bg-secondary"
      >
        <span className="size-4 flex-none rotate-180">{CHEVRON_ICON}</span>
        {texts.back}
      </button>
      <ScreenTitle
        title={texts.title}
        note={TODAY_TEXTS[locale].row.countOf(
          countAchievements(state),
          ACHIEVEMENTS.length,
        )}
        create={create}
      />
      {/* Only this moves when the screen changes: the create button would float in the wrong place. */}
      <ul
        aria-label={texts.title}
        className="enter grid grid-cols-2 gap-3 pt-1 @max-[19rem]/app:grid-cols-1 @min-[42rem]/app:grid-cols-3"
      >
        {ACHIEVEMENTS.map((id) => (
          <li
            key={id}
            className="flex min-w-0 flex-col items-center gap-2 rounded-2xl bg-card px-3 py-4 text-center text-sm"
          >
            <AchievementBadge achievement={id} isEarned={earned[id]} />
            <h4 className="text-lg/6 font-semibold text-balance">
              {texts.names[id]}
            </h4>
            <p className="rounded-lg bg-secondary px-2 py-0.5 font-medium">
              {texts.rarities[readRarity(id)]}
            </p>
            <p className="text-pretty text-muted-foreground">
              {texts.hints[id]}
            </p>
            <p
              className={`mt-auto ${earned[id] ? "font-semibold text-product-text" : "text-muted-foreground"}`}
            >
              {earned[id] ? texts.earned : texts.notYet}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
