import type { Locale } from "@/lib/locales";

type NotesTexts = {
  newNote: string;
  editNote: string;
  // Before the words of a note, on the button that opens them.
  edit: string;
  count: (notes: number) => string;
  // Told to a screen reader: the list.
  listTitle: string;
  search: string;
  folders: string;
  allNotes: string;
  newFolder: string;
  noFolder: string;
  mostFolders: (most: number) => string;
  makeTask: string;
  archive: string;
  archived: string;
  bringBack: string;
  // An idea is not something done, so the screen says what a note is for.
  none: string;
  purpose: string;
  noneInFolder: string;
  // The name of the field, and what stands in it while it is empty.
  words: string;
  noWords: string;
  folder: string;
  keep: string;
  folderName: string;
  noFolderName: string;
  createFolder: string;
  // Told to a screen reader.
  kept: (note: string) => string;
  noteArchived: (note: string) => string;
  noteBack: (note: string) => string;
  // After what is said of the task the note became.
  becameTask: string;
  folderCreated: (folder: string) => string;
  folderExists: (folder: string) => string;
};

export const NOTES_TEXTS: Record<Locale, NotesTexts> = {
  en: {
    newNote: "New note",
    editNote: "Edit note",
    edit: "Edit",
    count: (notes) => (notes === 1 ? "1 note" : `${String(notes)} notes`),
    listTitle: "Your notes",
    search: "Search notes",
    folders: "Folders",
    allNotes: "All",
    newFolder: "New folder",
    noFolder: "No folder",
    mostFolders: (most) => `Up to ${String(most)} folders.`,
    makeTask: "Make it a task",
    archive: "Archive",
    archived: "Archived",
    bringBack: "Bring back",
    none: "No notes",
    purpose:
      "A note keeps an idea that is not a task yet. Later it can become one.",
    noneInFolder: "No notes in this folder",
    words: "Write your idea",
    noWords: "Write something first.",
    folder: "Folder",
    keep: "Keep",
    folderName: "Name of the folder",
    noFolderName: "Give the folder a name first.",
    createFolder: "Create folder",
    kept: (note) => `Note kept: ${note}.`,
    noteArchived: (note) => `${note}: archived.`,
    noteBack: (note) => `${note}: back in your notes.`,
    becameTask: "The note is in Archived.",
    folderCreated: (folder) => `Folder created: ${folder}.`,
    folderExists: (folder) => `${folder} already exists, and it is open.`,
  },
  pt: {
    newNote: "Nova anotação",
    editNote: "Editar anotação",
    edit: "Editar",
    count: (notes) =>
      notes === 1 ? "1 anotação" : `${String(notes)} anotações`,
    listTitle: "Suas anotações",
    search: "Buscar anotação",
    folders: "Pastas",
    allNotes: "Todas",
    newFolder: "Nova pasta",
    noFolder: "Sem pasta",
    mostFolders: (most) => `Até ${String(most)} pastas.`,
    makeTask: "Virar tarefa",
    archive: "Arquivar",
    archived: "Arquivadas",
    bringBack: "Trazer de volta",
    none: "Nenhuma anotação",
    purpose:
      "Uma anotação guarda uma ideia que ainda não é tarefa. Depois ela pode virar uma.",
    noneInFolder: "Nenhuma anotação nesta pasta",
    words: "Escreva sua ideia",
    noWords: "Escreva algo primeiro.",
    folder: "Pasta",
    keep: "Guardar",
    folderName: "Nome da pasta",
    noFolderName: "Dê um nome à pasta primeiro.",
    createFolder: "Criar pasta",
    kept: (note) => `Anotação guardada: ${note}.`,
    noteArchived: (note) => `${note}: arquivada.`,
    noteBack: (note) => `${note}: de volta às suas anotações.`,
    becameTask: "A anotação está em Arquivadas.",
    folderCreated: (folder) => `Pasta criada: ${folder}.`,
    folderExists: (folder) => `${folder} já existe, e está aberta.`,
  },
};
