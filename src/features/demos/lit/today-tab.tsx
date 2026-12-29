import type { Reaction } from "@/lib/effects/reaction-kinds";
import { guessAttribute, type Attribute } from "./guess-attribute";
import { readEnergy } from "./lit-progress";
import {
  addAssistantTasks,
  addTask,
  hasAssistantTasks,
  readScore,
  setAttribute,
  TASK_XP,
  toggleTask,
  type LitTask,
  type TaskEntry,
} from "./lit-state";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { PlannedAssistant } from "./planned-assistant";
import { TaskForm, type TaskDraft } from "./task-form";
import { TaskList } from "./task-list";
import { TODAY_TEXTS } from "./today-texts";
import { WeeklyQuest } from "./weekly-quest";

const GAINED = `+${String(TASK_XP)} XP`;
const GIVEN_BACK = `−${String(TASK_XP)} XP`;

const BOTH_ADDED = "+2";

type TodayTabProps = LitTabProps &
  Readonly<{ draft: TaskDraft; onDraft: (draft: TaskDraft) => void }>;

export function TodayTab({
  locale,
  state,
  onAct,
  draft,
  onDraft,
}: TodayTabProps) {
  const texts = LIT_TEXTS[locale];
  const { tasks } = state;

  function changeTasks(
    target: Element,
    next: readonly LitTask[],
    reaction: Reaction,
  ) {
    onAct(target, { ...state, tasks: next }, reaction);
  }

  function add(entry: TaskEntry, button: HTMLButtonElement) {
    const next = addTask(tasks, entry);
    const [added] = next;
    if (next === tasks || !added) return;
    const attribute = texts.attributes[added.attribute];
    changeTasks(button, next, {
      kind: "save",
      gain: attribute,
      message: texts.added(added.text, attribute),
    });
  }

  function toggle(task: LitTask, row: HTMLSpanElement) {
    const next = toggleTask(tasks, task.id);
    const attribute = texts.attributes[task.attribute];
    const score = readScore(next);
    const energy = texts.energyNow(readEnergy(next));
    if (task.isDone) {
      const reopened = texts.reopened(task.text, attribute);
      changeTasks(row, next, {
        kind: "undo",
        gain: GIVEN_BACK,
        message: `${reopened} ${texts.score(score)} ${energy}`,
      });
      return;
    }
    const completed = texts.completed(task.text, attribute);
    const isLevelUp = score.level > readScore(tasks).level;
    changeTasks(row, next, {
      kind: isLevelUp ? "unlock" : "complete",
      gain: isLevelUp ? `${texts.level} ${String(score.level)}` : GAINED,
      message: `${completed} ${isLevelUp ? texts.levelUp(score.level) : texts.score(score)} ${energy}`,
    });
  }

  function chooseAttribute(
    task: LitTask,
    chosen: Attribute,
    chip: HTMLButtonElement,
  ) {
    const attribute = texts.attributes[chosen];
    changeTasks(chip, setAttribute(tasks, task.id, chosen), {
      kind: "next",
      gain: attribute,
      message: texts.moved(task.text, attribute),
    });
  }

  function addBoth(
    [first, second]: readonly [string, string],
    button: HTMLButtonElement,
  ) {
    const nameWithAttribute = (task: string) =>
      `${task} (${texts.attributes[guessAttribute(task)]})`;
    changeTasks(button, addAssistantTasks(tasks, [first, second]), {
      kind: "save",
      gain: BOTH_ADDED,
      message: TODAY_TEXTS[locale].assistant.result(
        nameWithAttribute(first),
        nameWithAttribute(second),
      ),
    });
  }

  return (
    <div className="grid items-start gap-8 @5xl/app:grid-cols-[3fr_2fr] @5xl/app:gap-12">
      <div className="flex min-w-0 flex-col gap-8">
        <TaskForm locale={locale} draft={draft} onDraft={onDraft} onAdd={add} />
        <TaskList
          locale={locale}
          tasks={tasks}
          onToggle={toggle}
          onSetAttribute={chooseAttribute}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <WeeklyQuest locale={locale} tasks={tasks} />
        <PlannedAssistant
          locale={locale}
          isAdded={hasAssistantTasks(tasks)}
          onAdd={addBoth}
        />
      </div>
    </div>
  );
}
