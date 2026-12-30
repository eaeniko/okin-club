"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import { ChoiceButtons } from "../choice-buttons";
import type { DemoProps } from "../demo-registry";
import { CourseCard } from "./course-card";
import { SkillTree } from "./skill-tree";
import { Achievements } from "./skills-achievements";
import {
  currentCourse,
  FIRST_COURSE,
  hasReachedGoal,
  INITIAL_WEEK,
  suggestCourse,
} from "./skills-plan";
import {
  continueLesson,
  COURSES,
  INITIAL_LESSONS,
  isFinished,
  openAchievements,
  type Course,
} from "./skills-state";
import { SKILLS_TEXTS } from "./skills-texts";
import { SkillsToday } from "./skills-today";

// What the stage needs around the demo, in the same download (demo-registry.ts).
export { ReactionLayer } from "@/components/ui/reaction-layer";
export { DemoLanding } from "../demo-landing";

const SCREENS = ["shelf", "tree"] as const;
const PLATFORMS = ["all", "A", "B", "C"] as const;
type PlatformChoice = (typeof PLATFORMS)[number];

export default function SkillsDemo({ locale }: DemoProps) {
  const texts = SKILLS_TEXTS[locale];
  const react = useReaction();
  const [state, setState] = useState(INITIAL_LESSONS);
  const [week, setWeek] = useState(INITIAL_WEEK);
  const [lastCourse, setLastCourse] = useState(FIRST_COURSE);
  const [screen, setScreen] = useState<(typeof SCREENS)[number]>("shelf");
  const [platform, setPlatform] = useState<PlatformChoice>("all");
  const current = currentCourse(state, lastCourse);

  function continueCourse({ id, lessons }: Course, button: HTMLButtonElement) {
    const next = continueLesson(state, id);
    setState(next);
    setWeek(week + 1);

    const isGoalReached = hasReachedGoal(week + 1);
    const openBefore = openAchievements(state);
    const unlocked = openAchievements(next).find(
      (achievement) => !openBefore.includes(achievement),
    );
    const achievement = unlocked && texts.achievements[unlocked].name;
    const message = [
      `${texts.courses[id]}: ${texts.lessonsDone(next[id], lessons)}.`,
      isFinished(next, id) && texts.courseFinished,
      achievement && texts.achievementUnlocked(achievement),
      isGoalReached && texts.goalReached,
    ]
      .filter(Boolean)
      .join(" ");
    // The goal comes once; the achievement stays written in its list.
    const prize = isGoalReached ? texts.goalReached : (achievement ?? null);
    react(button, {
      kind: prize === null ? "complete" : "unlock",
      gain: prize ?? texts.gain,
      message,
    });
  }

  // The two cards on top stay in place after their own buttons: only the shelf and the tree change the course above.
  function openCourse(course: Course, button: HTMLButtonElement) {
    continueCourse(course, button);
    if (state[course.id] + 1 < course.lessons) setLastCourse(course.id);
  }

  return (
    <div className="flex flex-col gap-8">
      <ChoiceButtons
        label={texts.screensLabel}
        choices={SCREENS}
        names={texts.screens}
        chosen={screen}
        onChoose={setScreen}
      />
      {screen === "tree" ? (
        <div className="enter">
          <SkillTree locale={locale} state={state} onContinue={openCourse} />
        </div>
      ) : (
        <div className="enter flex flex-col gap-8">
          <SkillsToday
            locale={locale}
            state={state}
            week={week}
            current={current}
            suggested={suggestCourse(state, current?.id)}
            onContinue={continueCourse}
          />
          <section className="flex flex-col gap-4">
            <h3 className="text-xl font-semibold">{texts.shelf}</h3>
            <ChoiceButtons
              label={texts.platform}
              choices={PLATFORMS}
              names={texts.platforms}
              chosen={platform}
              onChoose={setPlatform}
            />
            <ul className="grid gap-3 scene:grid-cols-2 scene:gap-4 lg:grid-cols-3">
              {COURSES.filter(
                (course) => platform === "all" || course.platform === platform,
              ).map((course) => (
                <CourseCard
                  key={course.id}
                  locale={locale}
                  course={course}
                  state={state}
                  onContinue={(button) => {
                    openCourse(course, button);
                  }}
                />
              ))}
            </ul>
          </section>
          <Achievements locale={locale} state={state} />
        </div>
      )}
    </div>
  );
}
