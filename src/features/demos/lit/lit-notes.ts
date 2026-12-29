import { cleanText, keepLines } from "../written-text";
import { cleanName, TASK_MAX_LENGTH } from "./task-details";

export const NOTE_MAX = 280;
export const FOLDER_NAME_MAX = 24;
export const FOLDERS_MAX = 12;

const SAMPLE_FOLDERS = ["ideas", "home"] as const;
export type SampleFolderId = (typeof SAMPLE_FOLDERS)[number];

// The newest first. The planned assistant shows the same words as the first one, and does not read it.
const SAMPLE_NOTES = [
  { id: "errands", folderId: null },
  { id: "corner", folderId: "home" },
  { id: "cat", folderId: "ideas" },
] as const;
export type SampleNoteId = (typeof SAMPLE_NOTES)[number]["id"];

export type LitNote = Readonly<{
  id: string;
  // Plain text, line breaks included: never HTML.
  text: string;
  // With null, it is in no folder.
  folderId: string | null;
  isArchived: boolean;
}>;
export type Folder = Readonly<{ id: string; name: string }>;
export type Notebook = Readonly<{
  notes: readonly LitNote[];
  folders: readonly Folder[];
}>;

export function createNotebook(
  noteTexts: Readonly<Record<SampleNoteId, string>>,
  folderNames: Readonly<Record<SampleFolderId, string>>,
): Notebook {
  return {
    notes: SAMPLE_NOTES.map((note) => ({
      ...note,
      text: noteTexts[note.id],
      isArchived: false,
    })),
    folders: SAMPLE_FOLDERS.map((id) => ({ id, name: folderNames[id] })),
  };
}

export function addNote(
  notebook: Notebook,
  typed: string,
  folderId: string | null,
): Notebook {
  const text = keepLines(typed, NOTE_MAX);
  if (text === "") return notebook;
  const note: LitNote = {
    // No note ever leaves, only to the archived ones, so the count never repeats.
    id: `note-${String(notebook.notes.length)}`,
    text,
    folderId,
    isArchived: false,
  };
  return { ...notebook, notes: [note, ...notebook.notes] };
}

function changeNote(
  notebook: Notebook,
  noteId: string,
  change: Partial<LitNote>,
): Notebook {
  return {
    ...notebook,
    notes: notebook.notes.map((note) =>
      note.id === noteId ? { ...note, ...change } : note,
    ),
  };
}

export function editNote(
  notebook: Notebook,
  noteId: string,
  typed: string,
  folderId: string | null,
) {
  const text = keepLines(typed, NOTE_MAX);
  if (text === "") return notebook;
  return changeNote(notebook, noteId, { text, folderId });
}

export function setArchived(
  notebook: Notebook,
  noteId: string,
  isArchived: boolean,
) {
  return changeNote(notebook, noteId, { isArchived });
}

// Case and accents only. foldText also drops signs, and would take "C++" for "C" and any emoji for any other.
const NAME_ORDER = new Intl.Collator("en", { sensitivity: "base" });

// The id is of the folder to open: the new one, or the one that has the name. With null, none was created.
export function addFolder(
  notebook: Notebook,
  typed: string,
): Readonly<{ notebook: Notebook; folderId: string | null }> {
  const { folders } = notebook;
  const name = cleanText(cleanName(typed), FOLDER_NAME_MAX);
  if (name === "") return { notebook, folderId: null };
  const same = folders.find(
    (folder) => NAME_ORDER.compare(folder.name, name) === 0,
  );
  if (same) return { notebook, folderId: same.id };
  if (folders.length >= FOLDERS_MAX) return { notebook, folderId: null };
  // No folder ever leaves, so the count never repeats.
  const folder: Folder = { id: `folder-${String(folders.length)}`, name };
  return {
    notebook: { ...notebook, folders: [...folders, folder] },
    folderId: folder.id,
  };
}

// The words of a note as the name of a task.
export function cutToTask(text: string) {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= TASK_MAX_LENGTH) return line;
  const cut = cleanName(line);
  // The cut fell between two words.
  if (line[cut.length] === " ") return cut;
  const lastSpace = cut.lastIndexOf(" ");
  return lastSpace === -1 ? cut : cut.slice(0, lastSpace);
}
