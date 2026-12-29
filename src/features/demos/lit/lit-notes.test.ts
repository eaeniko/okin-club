import { describe, expect, it } from "vitest";
import {
  addFolder,
  addNote,
  createNotebook,
  cutToTask,
  editNote,
  FOLDER_NAME_MAX,
  FOLDERS_MAX,
  NOTE_MAX,
  setArchived,
  type Notebook,
} from "./lit-notes";
import { LIT_TEXTS } from "./lit-texts";
import { TASK_MAX_LENGTH } from "./task-details";
import { TODAY_TEXTS } from "./today-texts";

const NOTEBOOK = createNotebook(LIT_TEXTS.en.notes, LIT_TEXTS.en.folders);
const NOTEBOOK_PT = createNotebook(LIT_TEXTS.pt.notes, LIT_TEXTS.pt.folders);
const TYPED = "Paint the door";
const FAMILY = "👨‍👩‍👧";

function findNote(notebook: Notebook, noteId: string) {
  const note = notebook.notes.find(({ id }) => id === noteId);
  if (!note) throw new Error(`No ${noteId}`);
  return note;
}

function readTexts({ notes }: Notebook) {
  return notes.map(({ text }) => text);
}

function readNames({ folders }: Notebook) {
  return folders.map(({ name }) => name);
}

function addFolders(notebook: Notebook, names: readonly string[]) {
  return names.reduce((book, name) => addFolder(book, name).notebook, notebook);
}

function fillFolders() {
  const names = Array.from(
    { length: FOLDERS_MAX - NOTEBOOK.folders.length },
    (_, index) => `Folder ${String(index)}`,
  );
  return addFolders(NOTEBOOK, names);
}

describe("the samples", () => {
  it.each([
    {
      locale: "en",
      folders: ["Ideas", "Home"],
      notes: [
        ["Today I need to buy fruit and study English.", null],
        ["A reading corner by the window, with the old lamp", "Home"],
        ["A name for the cat: Pixel", "Ideas"],
      ],
    },
    {
      locale: "pt",
      folders: ["Ideias", "Casa"],
      notes: [
        ["Hoje eu preciso comprar fruta e estudar inglês.", null],
        [
          "Um cantinho de leitura perto da janela, com a luminária antiga",
          "Casa",
        ],
        ["Nome para o gato: Pixel", "Ideias"],
      ],
    },
  ] as const)(
    "spec 015, AC-17, AC-17a: in $locale three notes and two folders, none archived",
    ({ locale, folders, notes }) => {
      const notebook = createNotebook(
        LIT_TEXTS[locale].notes,
        LIT_TEXTS[locale].folders,
      );
      const nameOf = (folderId: string | null) =>
        notebook.folders.find(({ id }) => id === folderId)?.name ?? null;

      expect(readNames(notebook)).toEqual(folders);
      expect(
        notebook.notes.map(({ text, folderId }) => [text, nameOf(folderId)]),
      ).toEqual(notes);
      expect(notebook.notes.some(({ isArchived }) => isArchived)).toBe(false);
    },
  );

  it.each(["en", "pt"] as const)(
    "spec 015, AC-20: in %s the first one is the sentence the assistant reads",
    (locale) => {
      const { sentence } = TODAY_TEXTS[locale].assistant;

      expect(`“${LIT_TEXTS[locale].notes.errands}”`).toBe(sentence);
    },
  );
});

describe("a note", () => {
  it("spec 015, AC-17: a new one goes first, in the folder chosen", () => {
    const added = addNote(NOTEBOOK, TYPED, "home");
    const [note] = added.notes;

    expect(readTexts(added)).toEqual([TYPED, ...readTexts(NOTEBOOK)]);
    expect(note).toMatchObject({ folderId: "home", isArchived: false });
    expect(added.folders).toEqual(NOTEBOOK.folders);
  });

  it("spec 015, AC-17: its line breaks stay", () => {
    const typed = "Milk\nBread\n\nCall mum";

    expect(readTexts(addNote(NOTEBOOK, typed, null))[0]).toBe(typed);
    expect(findNote(editNote(NOTEBOOK, "cat", typed, null), "cat").text).toBe(
      typed,
    );
  });

  it("spec 015, AC-17: what looks like code stays as typed", () => {
    const [text] = readTexts(addNote(NOTEBOOK, "<b>hi</b>", null));

    expect(text).toBe("<b>hi</b>");
    expect(text).toHaveLength(9);
  });

  it.each(["", "   ", "\n \t\n"])(
    "spec 015, AC-17: %j changes nothing, in a new one and in an edited one",
    (typed) => {
      expect(addNote(NOTEBOOK, typed, "home")).toEqual(NOTEBOOK);
      expect(editNote(NOTEBOOK, "cat", typed, "home")).toEqual(NOTEBOOK);
    },
  );

  it("spec 015, AC-17: it is cut at 280, and an emoji is never split", () => {
    const letters = "a".repeat(NOTE_MAX - 1);

    expect(NOTE_MAX).toBe(280);
    expect(readTexts(addNote(NOTEBOOK, `${letters}bc`, null))[0]).toBe(
      `${letters}b`,
    );
    for (const { notes } of [
      addNote(NOTEBOOK, `${letters}${FAMILY}`, null),
      editNote(NOTEBOOK, "errands", `${letters}${FAMILY}`, null),
    ])
      expect(notes[0]?.text).toBe(letters);
  });

  it("spec 015, AC-17: an edited one takes the words and the folder, and keeps its place and its group", () => {
    const archived = setArchived(NOTEBOOK, "corner", true);
    const edited = editNote(archived, "corner", ` ${TYPED} `, "ideas");
    const [errands, , cat] = NOTEBOOK.notes;

    expect(edited.notes).toEqual([
      errands,
      { id: "corner", text: TYPED, folderId: "ideas", isArchived: true },
      cat,
    ]);
    expect(
      findNote(editNote(NOTEBOOK, "corner", TYPED, null), "corner").folderId,
    ).toBeNull();
  });

  it("spec 015, AC-19: archived and brought back, it is where it was; a second press changes nothing", () => {
    const archived = setArchived(NOTEBOOK, "corner", true);

    expect(archived.notes.map(({ isArchived }) => isArchived)).toEqual([
      false,
      true,
      false,
    ]);
    expect(setArchived(archived, "corner", true)).toEqual(archived);
    expect(setArchived(archived, "corner", false)).toEqual(NOTEBOOK);
  });

  it("spec 015, AC-17: no two have the same id, with some of them archived", () => {
    const one = addNote(NOTEBOOK, TYPED, null);
    const firstId = one.notes[0]?.id ?? "";
    const two = addNote(setArchived(one, firstId, true), TYPED, null);
    const three = addNote(setArchived(two, "cat", true), TYPED, null);

    expect(new Set(three.notes.map(({ id }) => id)).size).toBe(6);
  });
});

describe("a folder", () => {
  it("spec 015, AC-17a: a new one goes last, with an id of its own", () => {
    const { notebook, folderId } = addFolder(NOTEBOOK, "  Trips ");
    const next = addFolder(notebook, "Books").notebook;

    expect(readNames(next)).toEqual(["Ideas", "Home", "Trips", "Books"]);
    expect(notebook.folders.at(-1)?.id).toBe(folderId);
    expect(new Set(next.folders.map(({ id }) => id)).size).toBe(4);
    expect(notebook.notes).toEqual(NOTEBOOK.notes);
  });

  it.each(["Ideias", "idéias", " IDEIAS ", "ide\u0301ias"])(
    "spec 015, AC-17a: %j opens Ideias and creates nothing",
    (typed) => {
      expect(addFolder(NOTEBOOK_PT, typed)).toEqual({
        notebook: NOTEBOOK_PT,
        folderId: "ideas",
      });
    },
  );

  it("spec 015, AC-17a: names that differ only in a sign or an emoji are not the same", () => {
    const names = ["C", "C++", "C#", "🏠", "🎮"];

    expect(readNames(addFolders(NOTEBOOK, names))).toEqual([
      ...readNames(NOTEBOOK),
      ...names,
    ]);
  });

  it.each(["", "  ", "\n"])("spec 015, AC-17a: %j creates none", (typed) => {
    expect(addFolder(NOTEBOOK, typed)).toEqual({
      notebook: NOTEBOOK,
      folderId: null,
    });
  });

  it("spec 015, AC-17a: the 13th is refused, and a repeated name still opens its own", () => {
    const full = fillFolders();

    expect(FOLDERS_MAX).toBe(12);
    expect(full.folders).toHaveLength(12);
    expect(addFolder(full, "One more")).toEqual({
      notebook: full,
      folderId: null,
    });
    expect(addFolder(full, "home")).toEqual({
      notebook: full,
      folderId: "home",
    });
  });

  it("spec 015, AC-17a: the name is one line, cut at 24 with no emoji split", () => {
    const letters = "a".repeat(FOLDER_NAME_MAX - 1);
    const names = [`${letters}bc`, `${letters}${FAMILY}`, "Trips\nand maps"];

    expect(FOLDER_NAME_MAX).toBe(24);
    expect(readNames(addFolders(NOTEBOOK, names)).slice(2)).toEqual([
      `${letters}b`,
      letters,
      "Trips and maps",
    ]);
  });

  it("spec 015, AC-17a: a name that is the same only after the cut opens the one that exists", () => {
    const { notebook, folderId } = addFolder(NOTEBOOK, "a".repeat(24));

    expect(addFolder(notebook, "a".repeat(30))).toEqual({ notebook, folderId });
  });
});

describe("cutToTask", () => {
  const FIFTY = "a".repeat(50);

  it("spec 015, AC-18: line breaks become one space", () => {
    expect(cutToTask(" Buy fruit\n\nand \r\n bread ")).toBe(
      "Buy fruit and bread",
    );
  });

  it("spec 015, AC-18: a text within the limit stays whole", () => {
    const text = `${FIFTY} ${"b".repeat(9)}`;

    expect(text).toHaveLength(TASK_MAX_LENGTH);
    expect(cutToTask(text)).toBe(text);
  });

  it("spec 015, AC-18: it is cut at the last whole word", () => {
    expect(cutToTask(`${FIFTY} ${"b".repeat(10)}`)).toBe(FIFTY);
    // The word that ends right at the limit is whole.
    expect(cutToTask(`${FIFTY} ${"b".repeat(9)} c`)).toBe(
      `${FIFTY} ${"b".repeat(9)}`,
    );
    expect(cutToTask(LIT_TEXTS.pt.notes.corner)).toBe(
      "Um cantinho de leitura perto da janela, com a luminária",
    );
  });

  it("spec 015, AC-18: a single word of 80 letters is cut at 60", () => {
    expect(cutToTask("a".repeat(80))).toBe("a".repeat(60));
  });

  it("spec 015, AC-18: an emoji is never split, alone at the cut or inside a word", () => {
    const letters = "a".repeat(58);

    expect(cutToTask(`${letters}${FAMILY}`)).toBe(letters);
    expect(cutToTask(`${letters} ${FAMILY}`)).toBe(letters);
    expect(cutToTask(`${FIFTY} bbbbbbb${FAMILY}`)).toBe(FIFTY);
  });
});
