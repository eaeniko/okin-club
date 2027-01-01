import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import type { LitNote } from "./lit-notes";
import { useFolderWriting, useNoteWriting } from "./use-note-writing";
import { useNotes } from "./use-notes";

const ARCHIVED = "[data-archived]";
const findNote = (noteId: string) => `[data-note="${noteId}"]`;

type NoteSavingOptions = Readonly<{
  locale: Locale;
  // Takes the panel away and shows the notes: what answers has to be on the screen.
  onSaved: () => void;
  // What changes in the list puts something else under the pointer.
  onMoved: () => void;
  answerOnRow: (place: string, reaction: Reaction, isStill?: boolean) => void;
}>;

// The notes, what is being written about them, and the answer to each change.
export function useNoteSaving({
  locale,
  onSaved,
  onMoved,
  answerOnRow,
}: NoteSavingOptions) {
  const notes = useNotes(locale);
  const note = useNoteWriting(locale, notes);
  const folder = useFolderWriting(locale, notes);

  function saveNote() {
    const saved = note.save();
    if (!saved) return;
    onSaved();
    answerOnRow(findNote(saved.noteId), saved.reaction);
  }

  function saveFolder() {
    const saved = folder.save();
    if (!saved) return;
    onSaved();
    answerOnRow(`[data-folder="${saved.folderId}"]`, saved.reaction);
  }

  function toggleArchived(toggled: LitNote, isGone: boolean) {
    const reaction = notes.toggleArchived(toggled);
    onMoved();
    // A long list does not jump to its end each time a note leaves it.
    if (isGone) answerOnRow(ARCHIVED, reaction, true);
    else answerOnRow(findNote(toggled.id), reaction);
  }

  return { notes, note, folder, saveNote, saveFolder, toggleArchived };
}
