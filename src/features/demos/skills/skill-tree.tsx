import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { SKILL_BRANCHES, skillLevel } from "./skills-plan";
import {
  COURSES,
  coursePercent,
  isFinished,
  type Course,
  type SkillsState,
} from "./skills-state";
import { SKILLS_TEXTS } from "./skills-texts";

// The border of the hexagon fills as the course goes on.
function SkillHexagon({
  level,
  percent,
}: Readonly<{ level: number; percent: number }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="10 8 100 104"
      strokeWidth="8"
      className="w-20 flex-none"
    >
      <path
        d={HEXAGON_PATH}
        className={`stroke-secondary ${level === 0 ? "fill-none" : "fill-product/20"}`}
      />
      {percent > 0 && (
        <path
          d={HEXAGON_PATH}
          pathLength="100"
          strokeDasharray={`${String(percent)} 100`}
          className="fill-none stroke-product transition-[stroke-dasharray]"
        />
      )}
      <text
        x="60"
        y="74"
        textAnchor="middle"
        className="fill-foreground font-brand text-[2.5rem] font-extrabold"
      >
        {level}
      </text>
    </svg>
  );
}

type SkillTreeProps = DemoProps &
  Readonly<{
    state: SkillsState;
    onContinue: (course: Course, button: HTMLButtonElement) => void;
  }>;

export function SkillTree({ locale, state, onContinue }: SkillTreeProps) {
  const texts = SKILLS_TEXTS[locale];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted-foreground">{texts.treeHint}</p>
      <div className="grid gap-4 lg:grid-cols-3">
        {SKILL_BRANCHES.map(({ id: branch, courses }) => (
          <section
            key={branch}
            className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 max-[19rem]:p-3"
          >
            <h3 className="text-xl font-semibold">{texts.branches[branch]}</h3>
            <ul className="flex flex-col">
              {COURSES.filter(({ id }) =>
                courses.some((courseId) => courseId === id),
              ).map((course) => {
                const level = skillLevel(state[course.id]);
                const isOver = isFinished(state, course.id);
                return (
                  <li
                    key={course.id}
                    className="group/skill flex gap-4 max-[19rem]:flex-col max-[19rem]:gap-2"
                  >
                    <div className="flex flex-col items-center max-[19rem]:items-start">
                      <SkillHexagon
                        level={level}
                        percent={coursePercent(state, course.id)}
                      />
                      <span className="w-1.5 flex-1 bg-secondary group-last/skill:hidden max-[19rem]:hidden" />
                    </div>
                    <div className="flex min-w-0 flex-col items-start gap-2 pb-6">
                      <h4 className="leading-snug font-semibold">
                        {texts.courses[course.id]}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {level === 0 ? texts.notStarted : texts.level(level)}
                      </p>
                      <ActionButton
                        label={isOver ? texts.finished : texts.practice}
                        subject={texts.courses[course.id]}
                        isOver={isOver}
                        onAct={(button) => {
                          onContinue(course, button);
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
