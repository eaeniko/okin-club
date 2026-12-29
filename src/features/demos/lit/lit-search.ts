import { foldText } from "../fold-text";
import type { LitNote } from "./lit-notes";
import type { LitTask } from "./lit-state";

// From the start of any word, as in the search of the Tracker. With no letter and no number, only
// the space before a word is looked for, so everything stays.
function createFilter(query: string) {
  const wanted = foldText(query);
  return (texts: readonly string[]) =>
    texts.some((text) => ` ${foldText(text)}`.includes(` ${wanted}`));
}

export function findTasks(tasks: readonly LitTask[], query: string) {
  const isWanted = createFilter(query);
  return tasks.filter(({ text, subtasks }) =>
    isWanted([text, ...subtasks.map((subtask) => subtask.text)]),
  );
}

// With no folder, it looks at every note: "All" of the row of folders.
export function findNotes(
  notes: readonly LitNote[],
  query: string,
  folderId: string | null,
) {
  const isWanted = createFilter(query);
  return notes.filter(
    (note) =>
      (folderId === null || note.folderId === folderId) &&
      isWanted([note.text]),
  );
}
