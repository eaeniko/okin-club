"use client";

import { useState } from "react";
import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import { useReaction } from "@/components/ui/reaction-layer";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { ProgressBar } from "../progress-bar";
import { CourseCover } from "./course-cover";
import {
  ACHIEVEMENT_IDS,
  continueLesson,
  COURSES,
  coursePercent,
  INITIAL_LESSONS,
  isFinished,
  openAchievements,
  type Course,
  type SkillsState,
} from "./skills-state";
import { SKILLS_TEXTS } from "./skills-texts";

function Achievements({ locale, state }: DemoProps & { state: SkillsState }) {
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

type CourseCardProps = DemoProps &
  Readonly<{
    course: Course;
    state: SkillsState;
    onContinue: (button: HTMLButtonElement) => void;
  }>;

function CourseCard({ locale, course, state, onContinue }: CourseCardProps) {
  const texts = SKILLS_TEXTS[locale];
  const { id, platform, lessons } = course;
  const percent = coursePercent(state, id);
  const isOver = isFinished(state, id);
  const nextStep = state[id] === 0 ? texts.start : texts.continue;

  return (
    <li
      className={`flex overflow-hidden rounded-2xl border bg-card transition-colors scene:flex-col ${isOver ? "border-product" : "border-border"}`}
    >
      <CourseCover
        course={id}
        className="w-20 flex-none max-[19rem]:hidden scene:h-28 scene:w-full"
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

export default function SkillsDemo({ locale }: DemoProps) {
  const texts = SKILLS_TEXTS[locale];
  const react = useReaction();
  const [state, setState] = useState(INITIAL_LESSONS);

  function continueCourse({ id, lessons }: Course, button: HTMLButtonElement) {
    const next = continueLesson(state, id);
    setState(next);

    const progress = `${texts.courses[id]}: ${texts.lessonsDone(next[id], lessons)}.`;
    const message = isFinished(next, id)
      ? `${progress} ${texts.courseFinished}`
      : progress;
    const openBefore = openAchievements(state);
    const unlocked = openAchievements(next).find(
      (achievement) => !openBefore.includes(achievement),
    );
    if (unlocked === undefined) {
      react(button, { kind: "complete", gain: texts.gain, message });
      return;
    }
    const { name } = texts.achievements[unlocked];
    react(button, {
      kind: "unlock",
      gain: name,
      message: `${message} ${texts.achievementUnlocked(name)}`,
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <Achievements locale={locale} state={state} />
      <section className="flex flex-col gap-3">
        <h3 className="text-xl font-semibold">{texts.shelf}</h3>
        <ul className="grid gap-3 scene:grid-cols-2 scene:gap-4 lg:grid-cols-3">
          {COURSES.map((course) => (
            <CourseCard
              key={course.id}
              locale={locale}
              course={course}
              state={state}
              onContinue={(button) => {
                continueCourse(course, button);
              }}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
