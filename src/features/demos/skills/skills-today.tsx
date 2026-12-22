import type { ReactNode } from "react";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { percentOf } from "../percent-of";
import { ProgressBar } from "../progress-bar";
import { CourseCover } from "./course-cover";
import { lessonsLeft, WEEK_GOAL } from "./skills-plan";
import { coursePercent, type Course, type SkillsState } from "./skills-state";
import { SKILLS_TEXTS } from "./skills-texts";

type TodayCardProps = Readonly<{
  title: string;
  course: Course;
  name: string;
  detail: string;
  percent: number;
  children: ReactNode;
}>;

function TodayCard({
  title,
  course,
  name,
  detail,
  percent,
  children,
}: TodayCardProps) {
  return (
    <section className="flex overflow-hidden rounded-3xl border border-product bg-card max-scene:flex-col">
      <CourseCover
        course={course.id}
        className="h-36 w-full flex-none scene:h-auto scene:w-2/5"
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 p-5">
        <h3 className="font-semibold text-product-text">{title}</h3>
        <div>
          <p className="text-2xl leading-tight font-semibold text-balance">
            {name}
          </p>
          <p className="text-muted-foreground">{detail}</p>
        </div>
        <ProgressBar percent={percent} />
        {children}
      </div>
    </section>
  );
}

type SkillsTodayProps = DemoProps &
  Readonly<{
    state: SkillsState;
    week: number;
    current?: Course;
    suggested?: Course;
    onContinue: (course: Course, button: HTMLButtonElement) => void;
  }>;

export function SkillsToday({
  locale,
  state,
  week,
  current,
  suggested,
  onContinue,
}: SkillsTodayProps) {
  const texts = SKILLS_TEXTS[locale];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {current && (
          <TodayCard
            title={texts.whereYouStopped}
            course={current}
            name={texts.courses[current.id]}
            detail={texts.lessonsDone(state[current.id], current.lessons)}
            percent={coursePercent(state, current.id)}
          >
            <ActionButton
              label={texts.watchLesson(state[current.id] + 1)}
              subject={texts.courses[current.id]}
              onAct={(button) => {
                onContinue(current, button);
              }}
            />
          </TodayCard>
        )}
        {suggested && (
          <TodayCard
            title={texts.suggestion}
            course={suggested}
            name={texts.courses[suggested.id]}
            detail={
              state[suggested.id] === 0
                ? texts.whyNew
                : texts.whyClose(lessonsLeft(state, suggested))
            }
            percent={coursePercent(state, suggested.id)}
          >
            <ActionButton
              label={texts.doItNow}
              subject={texts.courses[suggested.id]}
              onAct={(button) => {
                onContinue(suggested, button);
              }}
            />
          </TodayCard>
        )}
      </div>
      <section className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap justify-between gap-x-3">
          <h3 className="font-semibold">{texts.weekGoal}</h3>
          <p>
            {week >= WEEK_GOAL
              ? texts.goalReached
              : texts.lessonsDone(week, WEEK_GOAL)}
          </p>
        </div>
        <ProgressBar percent={percentOf(week, WEEK_GOAL)} />
      </section>
    </div>
  );
}
