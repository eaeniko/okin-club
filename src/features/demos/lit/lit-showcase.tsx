import type { DemoProps } from "../demo-registry";
import { ProgressBar } from "../progress-bar";
import { CheckBox } from "./check-box";
import { LevelDrawing } from "./level-badge";
import { BellDrawing, LitBrand, StreakCount } from "./lit-header";
import { START_PACE } from "./lit-mode";
import type { LitState } from "./lit-progress";
import {
  createTasks,
  readReminders,
  readScore,
  TASK_XP,
  type LitTask,
} from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { TaskMarks } from "./task-marks";
import { groupTasks, readDay } from "./today-tasks";
import { TODAY_TEXTS } from "./today-texts";

// The header of the demo with nothing to press.
function PictureHeader({ locale, state }: LitStateProps) {
  const { level, xp } = readScore(state.tasks);
  return (
    <div
      data-picture-header
      className="flex items-center justify-between gap-1 @max-[13rem]/app:gap-0"
    >
      <LitBrand />
      <div className="flex items-center gap-2 text-base @max-[19rem]/app:gap-0">
        <StreakCount locale={locale} state={state} />
        <span className="relative grid size-11 flex-none place-items-center @max-[13rem]/app:hidden">
          <BellDrawing hasDot={readReminders(state.tasks).length > 0} />
        </span>
        <span className="relative grid size-11 flex-none place-items-center font-semibold @max-[13rem]/app:size-9">
          <LevelDrawing level={level} xp={xp} />
        </span>
      </div>
    </div>
  );
}

function PictureTask({
  locale,
  task,
}: DemoProps & Readonly<{ task: LitTask }>) {
  return (
    <div className="flex items-center gap-3 border-b border-border py-2 last:border-0">
      <div
        data-picture-task
        className="flex min-w-0 items-center gap-3 @max-[13rem]/app:gap-1 @max-[13rem]/app:[&_.text-sm]:text-xs"
      >
        <span className="size-7 flex-none @max-[13rem]/app:size-5">
          <CheckBox isChecked={task.isDone} />
        </span>
        <span className="min-w-0">
          <span
            className={`block text-base/5 ${task.isDone ? "text-muted-foreground line-through" : ""}`}
          >
            {task.text}
          </span>
          <TaskMarks locale={locale} task={task} />
        </span>
      </div>
      {!task.isDone && (
        <span className="ml-auto flex-none font-semibold text-muted-foreground @max-[19rem]/app:hidden">
          {`+${String(TASK_XP)} XP`}
        </span>
      )}
    </div>
  );
}

// Today as the demo opens with it. It takes the name of the container of the app, so its pieces fit a narrow place as they do there.
export function LitShowcase({ locale }: DemoProps) {
  const { tabs, tasks, subtasks } = LIT_TEXTS[locale];
  const { count, groups } = TODAY_TEXTS[locale];
  const state: LitState = {
    tasks: createTasks(tasks, subtasks),
    pace: START_PACE,
  };
  const { done, total, percent } = readDay(state.tasks);

  return (
    <div className="@container/app">
      <div className="flex flex-col gap-3">
        <PictureHeader locale={locale} state={state} />
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-brand text-xl font-extrabold">
            {tabs.today}
          </span>
          <span className="text-muted-foreground">{count(done, total)}</span>
        </div>
        <div className="*:h-1.5">
          <ProgressBar percent={percent} />
        </div>
        {groupTasks(state.tasks, groups).map(({ id, title, tasks: rows }) => (
          <div key={id}>
            <span className="font-semibold text-muted-foreground">{title}</span>
            {rows.map((task) => (
              <PictureTask key={task.id} locale={locale} task={task} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
