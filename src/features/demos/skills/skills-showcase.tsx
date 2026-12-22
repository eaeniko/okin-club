import type { Locale } from "@/lib/locales";
import { ProgressBar } from "../progress-bar";
import { SKILLS_TEXTS } from "./skills-texts";

// In the order of the courses in skills-texts.ts.
const COURSE_DETAILS = [
  { platform: "A", percent: 63, symbol: "</>", cover: "bg-product/25" },
  { platform: "B", percent: 95, symbol: "Aa", cover: "bg-product/35" },
  { platform: "C", percent: 38, symbol: "DB", cover: "bg-product/15" },
  { platform: "A", percent: 20, symbol: "~~", cover: "bg-product/30" },
  { platform: "B", percent: 0, symbol: "[+]", cover: "bg-product/15" },
  { platform: "C", percent: 100, symbol: "Tt", cover: "bg-product/35" },
];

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
  const { platform, courses, achievements } = SKILLS_TEXTS[locale];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 @min-[15rem]:grid-cols-2 @lg:grid-cols-3">
        {COURSE_DETAILS.map((course, index) => (
          <div
            key={courses[index]}
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div
              className={`flex h-14 items-center justify-center font-brand text-lg font-extrabold text-product-text ${course.cover}`}
            >
              {course.symbol}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-3">
              <p className="leading-snug font-semibold">{courses[index]}</p>
              <p className="mt-auto text-xs text-muted-foreground">
                {platform} {course.platform}
              </p>
              <div className="flex items-center gap-2 text-xs">
                <ProgressBar percent={course.percent} />
                <span className="whitespace-nowrap">{course.percent}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-semibold">{achievements.title}</span>
        <Achievement name={achievements.firstCourse} isUnlocked />
        <Achievement name={achievements.twoOnTheShelf} isUnlocked={false} />
      </div>
    </div>
  );
}
