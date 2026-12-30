import { useState } from "react";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import { cutToTask, type LitNote } from "./lit-notes";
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
  // The one that became this task.
  note?: LitNote;
}>;

type Writing = Readonly<{ draftId: string; taskId?: string; note?: LitNote }>;

// Never the id of a task. With its words in it: once the note changes, the task starts again from them.
const readNoteDraftId = ({ id, text }: LitNote) => `note ${id} ${text}`;

// The task being written, a new one or one of the list. What was not saved stays, for each of them, until the demo closes.
export function useTaskWriting(locale: Locale, state: LitState) {
  const { tasks } = state;
  const [{ draftId, taskId, note }, setWriting] = useState<Writing>({
    draftId: NEW_TASK,
  });
  const [drafts, setDrafts] = useState<
    Readonly<Record<string, TaskEntry | undefined>>
  >({});
  const before = tasks.find(({ id }) => id === taskId);
  const start = before
    ? readTaskEntry(before)
    : { ...EMPTY_ENTRY, text: note ? cutToTask(note.text) : "" };
  const entry = drafts[draftId] ?? start;

  function setDraft(draft: TaskEntry | undefined) {
    setDrafts({ ...drafts, [draftId]: draft });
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
      : describeNewTask(locale, task, note !== undefined);
    const nextState = { ...state, tasks: next };
    return {
      task,
      state: nextState,
      reaction: nameAchievements(locale, reaction, state, nextState),
      note,
    };
  }

  return {
    entry,
    isNew: !before,
    // With no task, a new one. Each start forgets the note of the one before.
    start: (task?: LitTask) => {
      setWriting({ draftId: task?.id ?? NEW_TASK, taskId: task?.id });
    },
    // A new task with the words of a note, in a draft of its own: the new task being written stays as it is.
    startFromNote: (from: LitNote) => {
      setWriting({ draftId: readNoteDraftId(from), note: from });
    },
    write: setDraft,
    save,
  };
}
