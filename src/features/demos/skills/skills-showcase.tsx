import type { Locale } from "@/lib/locales";
import { ProgressBar } from "../progress-bar";
import { CourseCover } from "./course-cover";
import {
  ACHIEVEMENT_IDS,
  COURSES,
  coursePercent,
  INITIAL_LESSONS,
  openAchievements,
} from "./skills-state";
import { SKILLS_TEXTS } from "./skills-texts";

function Achievement({
  name,
  isUnlocked,
}: Readonly<{ name: string; isUnlocked: boolean }>) {
  return (
    <span
      className={`rounded-full border px-3 py-1.5 font-medium ${
        isUnlocked
          ? "border-product text-product-text"
          : "border-dashed border-brand-outline text-muted-foreground"
      }`}
    >
      {name}
    </span>
  );
}

export function SkillsShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = SKILLS_TEXTS[locale];
  const open = openAchievements(INITIAL_LESSONS);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 @min-[15rem]:grid-cols-2 @lg:grid-cols-3">
        {COURSES.map(({ id, platform }) => {
          const percent = coursePercent(INITIAL_LESSONS, id);
          return (
            <div
              key={id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
            >
              <CourseCover course={id} className="h-20" />
              <div className="flex flex-1 flex-col gap-2 p-3">
                <p className="leading-snug font-semibold">
                  {texts.courses[id]}
                </p>
                <p className="mt-auto text-xs text-muted-foreground">
                  {texts.platform} {platform}
                </p>
                <div className="flex items-center gap-2 text-xs">
                  <ProgressBar percent={percent} />
                  <span className="whitespace-nowrap">{percent}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-semibold">{texts.achievementsTitle}</span>
        {ACHIEVEMENT_IDS.map((id) => (
          <Achievement
            key={id}
            name={texts.achievements[id].name}
            isUnlocked={open.includes(id)}
          />
        ))}
      </div>
    </div>
  );
}
