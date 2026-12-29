import { useRef, type ReactNode } from "react";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import { foldText } from "../fold-text";
import { percentOf } from "../percent-of";
import { ProgressBar } from "../progress-bar";
import { SearchField } from "../search-field";
import { guessAttribute, type Attribute } from "./guess-attribute";
import { readEnergy } from "./lit-progress";
import { findTasks } from "./lit-search";
import {
  addAssistantTasks,
  hasAssistantTasks,
  readScore,
  readTodayTasks,
  setAttribute,
  TASK_XP,
  toggleSubtask,
  toggleTask,
  type LitTask,
} from "./lit-state";
import type { LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { PlannedAssistant } from "./planned-assistant";
import { ScreenTitle } from "./screen-title";
import type { Subtask } from "./task-details";
import { TaskList } from "./task-list";
import { TODAY_TEXTS } from "./today-texts";
import { WeeklyQuest } from "./weekly-quest";

const GAINED = `+${String(TASK_XP)} XP`;
const GIVEN_BACK = `−${String(TASK_XP)} XP`;

const BOTH_ADDED = "+2";

function useTaskActions({ locale, state, onAct }: LitTabProps) {
  const texts = LIT_TEXTS[locale];
  const { tasks } = state;

  function changeTasks(
    target: Element,
    next: readonly LitTask[],
    reaction: Reaction,
  ) {
    onAct(target, { ...state, tasks: next }, reaction);
  }

  function toggle(task: LitTask, row: Element) {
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

  function toggleStep(task: LitTask, subtask: Subtask, row: Element) {
    const { subtaskDone, subtaskOpen, countOf } = TODAY_TEXTS[locale].row;
    const isDone = !subtask.isDone;
    const doneCount =
      task.subtasks.filter((other) => other.isDone).length + (isDone ? 1 : -1);
    const count = countOf(doneCount, task.subtasks.length);
    const say = isDone ? subtaskDone : subtaskOpen;
    changeTasks(row, toggleSubtask(tasks, task.id, subtask.id), {
      kind: isDone ? "save" : "undo",
      message: say(subtask.text, count, task.text),
    });
  }

  function chooseAttribute(task: LitTask, chosen: Attribute, chip: Element) {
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

  return { toggle, toggleStep, chooseAttribute, addBoth };
}

function readDay(tasks: readonly LitTask[]) {
  const today = readTodayTasks(tasks);
  const done = today.filter(({ isDone }) => isDone).length;
  return {
    done,
    total: today.length,
    percent: today.length === 0 ? 0 : percentOf(done, today.length),
  };
}

type TodayScreenProps = LitTabProps &
  Readonly<{
    // Kept by the demo, so another screen does not lose it.
    query: string;
    onQuery: (query: string) => void;
    create: ReactNode;
  }>;

export function TodayScreen({
  query,
  onQuery,
  create,
  ...props
}: TodayScreenProps) {
  const { locale, state } = props;
  const { tasks } = state;
  const { count, search } = TODAY_TEXTS[locale];
  const { toggle, toggleStep, chooseAttribute, addBoth } =
    useTaskActions(props);
  const fieldRef = useRef<HTMLInputElement>(null);
  const { done, total, percent } = readDay(tasks);
  const foundCount = findTasks(tasks, query).length;
  const found = foundCount === 0 ? search.nothing : search.found(foundCount);

  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle
        title={LIT_TEXTS[locale].tabs.today}
        note={count(done, total)}
        create={create}
      />
      <div className="*:h-1.5">
        <ProgressBar percent={percent} />
      </div>
      <SearchField
        label={search.label}
        clearText={search.clear}
        query={query}
        onQuery={onQuery}
        found={foldText(query) === "" ? "" : found}
        fieldRef={fieldRef}
      />
      {/* Only this moves when the screen changes: the create button would float in the wrong place. */}
      <div className="enter flex flex-col gap-6 pt-1">
        <TaskList
          locale={locale}
          tasks={tasks}
          query={query}
          onClearQuery={() => {
            onQuery("");
            fieldRef.current?.focus();
          }}
          onToggle={toggle}
          onToggleSubtask={toggleStep}
          onSetAttribute={chooseAttribute}
        />
        <WeeklyQuest locale={locale} tasks={tasks} />
        {/* Until the notes come, and it goes under the one it reads. */}
        <PlannedAssistant
          locale={locale}
          isAdded={hasAssistantTasks(tasks)}
          onAdd={addBoth}
        />
      </div>
    </div>
  );
}
