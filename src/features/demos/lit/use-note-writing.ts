import { useState } from "react";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import {
  addFolder,
  addNote,
  cutToTask,
  editNote,
  type LitNote,
} from "./lit-notes";
import { NOTES_TEXTS } from "./notes-texts";
import type { NotesState } from "./use-notes";

// No note has this id.
const NEW_NOTE = "new";

// With no folder chosen in the panel, the note stays where it is, and a new one goes to the open folder.
type NoteDraft = Readonly<{ text: string; folderId?: string | null }>;
export type NoteEntry = Readonly<{ text: string; folderId: string | null }>;

// The note being written, a new one or one of the list. What was not kept stays, for each of them, until the demo closes.
export function useNoteWriting(locale: Locale, notes: NotesState) {
  const { notebook, setNotebook } = notes;
  const [noteId, setNoteId] = useState(NEW_NOTE);
  const [drafts, setDrafts] = useState<
    Readonly<Record<string, NoteDraft | undefined>>
  >({});
  const before = notebook.notes.find(({ id }) => id === noteId);
  const start: NoteEntry = before ?? { text: "", folderId: notes.folderId };
  const { text, folderId = start.folderId } = drafts[noteId] ?? start;

  function write(draft: NoteDraft | undefined) {
    setDrafts({ ...drafts, [noteId]: draft });
  }

  // Null with nothing written: nothing changes.
  function save(): Readonly<{ noteId: string; reaction: Reaction }> | null {
    const next = before
      ? editNote(notebook, before.id, text, folderId)
      : addNote(notebook, text, folderId);
    const note = before
      ? next.notes.find(({ id }) => id === before.id)
      : next.notes[0];
    if (next === notebook || !note) return null;
    setNotebook(next);
    write(undefined);
    notes.show(note, !before);
    const message = NOTES_TEXTS[locale].kept(cutToTask(note.text));
    return { noteId: note.id, reaction: { kind: "save", message } };
  }

  return {
    entry: { text, folderId },
    isNew: !before,
    // With no note, a new one.
    start: (note?: LitNote) => {
      setNoteId(note?.id ?? NEW_NOTE);
    },
    writeText: (typed: string) => {
      write({ ...drafts[noteId], text: typed });
    },
    chooseFolder: (chosenId: string | null) => {
      write({ text, folderId: chosenId });
    },
    save,
  };
}

// The name of a new folder, which also stays when its panel closes.
export function useFolderWriting(locale: Locale, notes: NotesState) {
  const [name, setName] = useState("");

  // Opens the new folder, or the one that has the name. Null with none.
  function save(): Readonly<{ folderId: string; reaction: Reaction }> | null {
    const { notebook, folderId } = addFolder(notes.notebook, name);
    const folder = notebook.folders.find(({ id }) => id === folderId);
    if (!folder) return null;
    const { folderCreated, folderExists } = NOTES_TEXTS[locale];
    const say = notebook === notes.notebook ? folderExists : folderCreated;
    notes.setNotebook(notebook);
    notes.setFolderId(folder.id);
    // It could hide what is in the folder.
    notes.setQuery("");
    setName("");
    return {
      folderId: folder.id,
      reaction: { kind: "save", message: say(folder.name) },
    };
  }

  return { name, setName, save };
}
