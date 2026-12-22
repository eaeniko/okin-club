import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { ProgressBar } from "../progress-bar";
import { CourseCover } from "./course-cover";
import {
  coursePercent,
  isFinished,
  type Course,
  type SkillsState,
} from "./skills-state";
import { SKILLS_TEXTS } from "./skills-texts";

type CourseCardProps = DemoProps &
  Readonly<{
    course: Course;
    state: SkillsState;
    onContinue: (button: HTMLButtonElement) => void;
  }>;

export function CourseCard({
  locale,
  course,
  state,
  onContinue,
}: CourseCardProps) {
  const texts = SKILLS_TEXTS[locale];
  const { id, platform, lessons } = course;
  const percent = coursePercent(state, id);
  const isOver = isFinished(state, id);
  const nextStep = state[id] === 0 ? texts.start : texts.continue;

  return (
    <li
      className={`lift flex rounded-2xl border bg-card transition-colors scene:flex-col ${isOver ? "border-product" : "border-border"}`}
    >
      <CourseCover
        course={id}
        className="w-20 flex-none rounded-l-[0.9rem] max-[19rem]:hidden scene:h-36 scene:w-full scene:rounded-t-[0.9rem] scene:rounded-bl-none"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div>
          <h4 className="text-lg leading-snug font-semibold">
            {texts.courses[id]}
          </h4>
          <p className="text-sm text-muted-foreground">
            {texts.platform} {platform}
          </p>
        </div>
        <div className="mt-auto flex flex-col gap-1.5">
          <ProgressBar percent={percent} />
          <p className="flex flex-wrap justify-between gap-x-3 text-sm">
            <span className="text-muted-foreground">
              {texts.lessonsDone(state[id], lessons)}
            </span>
            <span className="font-semibold">{percent}%</span>
          </p>
        </div>
        <div>
          <ActionButton
            label={isOver ? texts.finished : nextStep}
            subject={texts.courses[id]}
            isOver={isOver}
            onAct={onContinue}
          />
        </div>
      </div>
    </li>
  );
}
