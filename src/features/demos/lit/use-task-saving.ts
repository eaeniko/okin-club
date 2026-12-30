import { useState } from "react";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { LitNote } from "./lit-notes";
import { findTasks } from "./lit-search";
import type { LitActOptions } from "./use-lit-act";
import { useTaskWriting } from "./use-task-writing";

type TaskSavingOptions = LitActOptions &
  Readonly<{
    // Takes the panel away and shows Today: the row that answers has to be on the screen.
    onSaved: () => void;
    // The note became a task.
    onNoteUsed: (note: LitNote) => void;
    answerOnRow: (place: string, reaction: Reaction) => void;
  }>;

// The search of Today, the task being written, and what happens when it is saved.
export function useTaskSaving({
  locale,
  state,
  onState,
  onSaved,
  onNoteUsed,
  answerOnRow,
}: TaskSavingOptions) {
  const [query, setQuery] = useState("");
  const task = useTaskWriting(locale, state);

  function saveTask() {
    const saved = task.save();
    if (!saved) return;
    onState(saved.state);
    if (saved.note) onNoteUsed(saved.note);
    onSaved();
    if (task.isNew || findTasks([saved.task], query).length === 0) setQuery("");
    answerOnRow(`[data-task="${saved.task.id}"]`, saved.reaction);
  }

  return { query, setQuery, task, saveTask };
}
