import { useState } from "react";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import {
  createNotebook,
  cutToTask,
  setArchived,
  type LitNote,
} from "./lit-notes";
import { findNotes } from "./lit-search";
import { LIT_TEXTS } from "./lit-texts";
import { NOTES_TEXTS } from "./notes-texts";

// The notes and what the person is looking at, kept by the demo: another screen loses none of it.
export function useNotes(locale: Locale) {
  const [notebook, setNotebook] = useState(() =>
    createNotebook(LIT_TEXTS[locale].notes, LIT_TEXTS[locale].folders),
  );
  // The open folder; with null, every note.
  const [folderId, setFolderId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [isArchivedOpen, setIsArchivedOpen] = useState(false);

  // What was saved has to be on the screen, or it would seem lost.
  function show(note: LitNote, isNew: boolean) {
    if (folderId !== null) setFolderId(note.folderId);
    if (isNew || findNotes([note], query, null).length === 0) setQuery("");
    if (note.isArchived) setIsArchivedOpen(true);
  }

  // The answer to the change.
  function toggleArchived(note: LitNote): Reaction {
    const { noteArchived, noteBack } = NOTES_TEXTS[locale];
    const name = cutToTask(note.text);
    setNotebook(setArchived(notebook, note.id, !note.isArchived));
    return note.isArchived
      ? { kind: "undo", message: noteBack(name) }
      : { kind: "save", message: noteArchived(name) };
  }

  return {
    notebook,
    setNotebook,
    folderId,
    setFolderId,
    query,
    setQuery,
    isArchivedOpen,
    setIsArchivedOpen,
    show,
    toggleArchived,
  };
}

export type NotesState = ReturnType<typeof useNotes>;
