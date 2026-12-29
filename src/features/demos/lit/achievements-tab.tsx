import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import { ACHIEVEMENTS_TEXTS } from "./achievements-texts";
import { ACHIEVEMENTS, readAchievements } from "./lit-progress";
import type { LitStateProps } from "./lit-tab-props";

function Badge({ isEarned }: Readonly<{ isEarned: boolean }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="14 10 92 100"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-14 flex-none fill-none"
    >
      <path
        d={HEXAGON_PATH}
        strokeWidth="4"
        strokeDasharray={isEarned ? undefined : "9 9"}
        className={
          isEarned ? "fill-product stroke-product" : "stroke-brand-outline"
        }
      />
      {isEarned && (
        <path
          d="M43 61L55 73L78 48"
          strokeWidth="9"
          className="stroke-on-product"
        />
      )}
    </svg>
  );
}

export function AchievementsTab({ locale, state }: LitStateProps) {
  const texts = ACHIEVEMENTS_TEXTS[locale];
  const earned = readAchievements(state);

  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-xl font-semibold">{texts.title}</h3>
      <ul
        aria-label={texts.title}
        className="grid gap-3 @min-[47.5rem]/app:grid-cols-2 @5xl/app:grid-cols-3"
      >
        {ACHIEVEMENTS.map((id) => {
          const hint = texts.hints[id];
          return (
            <li
              key={id}
              className="flex items-center gap-4 rounded-3xl border border-border bg-card p-4 max-[19rem]:flex-col max-[19rem]:items-start"
            >
              <Badge isEarned={earned[id]} />
              <div className="min-w-0">
                <p className="text-lg font-semibold">{texts.names[id]}</p>
                {hint !== undefined && <p>{hint}</p>}
                <p
                  className={`text-sm ${earned[id] ? "font-semibold text-product-text" : "text-muted-foreground"}`}
                >
                  {earned[id] ? texts.earned : texts.notYet}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
