import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import type { DemoProps } from "../demo-registry";
import {
  ACHIEVEMENT_IDS,
  openAchievements,
  type SkillsState,
} from "./skills-state";
import { SKILLS_TEXTS } from "./skills-texts";

export function Achievements({
  locale,
  state,
}: DemoProps & { state: SkillsState }) {
  const texts = SKILLS_TEXTS[locale];
  const open = openAchievements(state);

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xl font-semibold">{texts.achievementsTitle}</h3>
      <ul className="grid gap-2 scene:grid-cols-3 scene:gap-4">
        {ACHIEVEMENT_IDS.map((id) => {
          const { name, goal } = texts.achievements[id];
          const isOpen = open.includes(id);
          return (
            <li
              key={id}
              className={`flex items-center gap-3 rounded-2xl border px-3 py-2 transition-colors scene:p-4 ${
                isOpen
                  ? "border-product bg-product/15"
                  : "border-dashed border-brand-outline"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="14 12 92 96"
                strokeWidth="6"
                className="w-9 flex-none scene:w-11"
              >
                <path
                  d={HEXAGON_PATH}
                  strokeDasharray={isOpen ? undefined : "14 12"}
                  className={
                    isOpen
                      ? "fill-product stroke-product"
                      : "fill-none stroke-brand-outline"
                  }
                />
                {isOpen && (
                  <path
                    d="M42 61L55 74L79 47"
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="fill-none stroke-on-product"
                  />
                )}
              </svg>
              <p className="flex min-w-0 flex-col">
                <span className="leading-snug font-semibold">{name}</span>
                <span className="text-sm text-muted-foreground">
                  {isOpen ? texts.unlocked : goal}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
