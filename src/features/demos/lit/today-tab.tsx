import type { Reaction } from "@/lib/effects/reaction-kinds";
import { ATTRIBUTES, type Attribute } from "./guess-attribute";
import { readEnergy } from "./lit-progress";
import {
  addTask,
  readScore,
  setAttribute,
  TASK_XP,
  toggleTask,
  type LitTask,
} from "./lit-state";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { TaskForm, type TaskDraft } from "./task-form";
import { TaskRow } from "./task-row";

const GAINED = `+${String(TASK_XP)} XP`;
const GIVEN_BACK = `−${String(TASK_XP)} XP`;

// Until the four are offered in a group, one tap picks the following one.
function followingAttribute(attribute: Attribute): Attribute {
  const position = ATTRIBUTES.indexOf(attribute) + 1;
  return ATTRIBUTES[position % ATTRIBUTES.length] ?? attribute;
}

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

  function add(typed: string, chosen: Attribute, button: HTMLButtonElement) {
    const next = addTask(tasks, typed, chosen);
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

  function correctAttribute(task: LitTask, chip: HTMLButtonElement) {
    const chosen = followingAttribute(task.attribute);
    const attribute = texts.attributes[chosen];
    changeTasks(chip, setAttribute(tasks, task.id, chosen), {
      kind: "next",
      gain: attribute,
      message: texts.moved(task.text, attribute),
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <TaskForm locale={locale} draft={draft} onDraft={onDraft} onAdd={add} />
      <section className="flex min-w-0 flex-col gap-3">
        <h3 className="text-xl font-semibold">{texts.tasksTitle}</h3>
        <ul className="flex flex-col gap-2">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              locale={locale}
              task={task}
              onToggle={(row) => {
                toggle(task, row);
              }}
              onChangeAttribute={(chip) => {
                correctAttribute(task, chip);
              }}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
