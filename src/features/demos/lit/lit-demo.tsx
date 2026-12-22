"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { DemoProps } from "../demo-registry";
import type { Attribute } from "./guess-attribute";
import { LitScore } from "./lit-score";
import {
  addTask,
  changeAttribute,
  createTasks,
  readScore,
  TASK_XP,
  toggleTask,
  type LitTask,
} from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { TaskForm } from "./task-form";
import { TaskRow } from "./task-row";

const GAINED = `+${String(TASK_XP)} XP`;
const GIVEN_BACK = `−${String(TASK_XP)} XP`;

export default function LitDemo({ locale }: DemoProps) {
  const texts = LIT_TEXTS[locale];
  const react = useReaction();
  const [tasks, setTasks] = useState(() => createTasks(texts.tasks));

  function add(typed: string, chosen: Attribute, button: HTMLButtonElement) {
    const next = addTask(tasks, typed, chosen);
    const [added] = next;
    if (next === tasks || !added) return;
    setTasks(next);
    const attribute = texts.attributes[added.attribute];
    react(button, {
      kind: "save",
      gain: attribute,
      message: texts.added(added.text, attribute),
    });
  }

  function toggle(task: LitTask, box: HTMLInputElement) {
    const next = toggleTask(tasks, task.id);
    setTasks(next);
    const attribute = texts.attributes[task.attribute];
    const score = readScore(next);
    if (task.isDone) {
      react(box, {
        kind: "undo",
        gain: GIVEN_BACK,
        message: `${texts.reopened(task.text, attribute)} ${texts.score(score)}`,
      });
      return;
    }
    const completed = texts.completed(task.text, attribute);
    if (score.level > readScore(tasks).level) {
      react(box, {
        kind: "unlock",
        gain: `${texts.level} ${String(score.level)}`,
        message: `${completed} ${texts.levelUp(score.level)}`,
      });
      return;
    }
    react(box, {
      kind: "complete",
      gain: GAINED,
      message: `${completed} ${texts.score(score)}`,
    });
  }

  function correctAttribute({ id, text }: LitTask, chip: HTMLButtonElement) {
    const next = changeAttribute(tasks, id);
    setTasks(next);
    const corrected = next.find((task) => task.id === id);
    if (!corrected) return;
    const attribute = texts.attributes[corrected.attribute];
    react(chip, {
      kind: "next",
      gain: attribute,
      message: texts.moved(text, attribute),
    });
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <LitScore locale={locale} tasks={tasks} />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <TaskForm locale={locale} onAdd={add} />
        <section className="flex min-w-0 flex-col gap-3">
          <h3 className="text-xl font-semibold">{texts.tasksTitle}</h3>
          <ul className="flex flex-col gap-2">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                locale={locale}
                task={task}
                onToggle={(box) => {
                  toggle(task, box);
                }}
                onChangeAttribute={(chip) => {
                  correctAttribute(task, chip);
                }}
              />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
