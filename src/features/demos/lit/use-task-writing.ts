import { useState } from "react";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import type { LitState } from "./lit-progress";
import {
  addTask,
  editTask,
  readTaskEntry,
  type LitTask,
  type TaskEntry,
} from "./lit-state";
import { describeEditedTask, describeNewTask } from "./saved-task";
import { NO_DETAILS } from "./task-details";
import { nameAchievements } from "./use-lit-act";

const EMPTY_ENTRY: TaskEntry = { ...NO_DETAILS, text: "", attribute: null };
// No task has this id.
const NEW_TASK = "new";

type SavedTask = Readonly<{
  task: LitTask;
  state: LitState;
  reaction: Reaction;
}>;

// The task being written, a new one or one of the list. What was not saved stays, for each of them, until the demo closes.
export function useTaskWriting(locale: Locale, state: LitState) {
  const { tasks } = state;
  const [taskId, setTaskId] = useState(NEW_TASK);
  const [drafts, setDrafts] = useState<
    Readonly<Record<string, TaskEntry | undefined>>
  >({});
  const before = tasks.find(({ id }) => id === taskId);
  const entry =
    drafts[taskId] ?? (before ? readTaskEntry(before) : EMPTY_ENTRY);

  function setDraft(draft: TaskEntry | undefined) {
    setDrafts({ ...drafts, [taskId]: draft });
  }

  // Null with no name written: nothing changes.
  function save(): SavedTask | null {
    const next = before
      ? editTask(tasks, before.id, entry)
      : addTask(tasks, entry);
    const task = before ? next.find(({ id }) => id === before.id) : next[0];
    if (next === tasks || !task) return null;
    setDraft(undefined);
    const reaction = before
      ? describeEditedTask(locale, { before, after: task, tasks: next })
      : describeNewTask(locale, task);
    const nextState = { ...state, tasks: next };
    return {
      task,
      state: nextState,
      reaction: nameAchievements(locale, reaction, state, nextState),
    };
  }

  return {
    entry,
    isNew: !before,
    // With no task, a new one.
    start: (task?: LitTask) => {
      setTaskId(task?.id ?? NEW_TASK);
    },
    write: setDraft,
    save,
  };
}
