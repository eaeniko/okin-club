import { describe, expect, it } from "vitest";
import { createNotebook, setArchived } from "./lit-notes";
import { findNotes, findTasks } from "./lit-search";
import { createTasks } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

const { tasks, subtasks, notes, folders } = LIT_TEXTS.pt;
const TASKS = createTasks(tasks, subtasks);
const { notes: NOTES } = createNotebook(notes, folders);

function readIds(found: readonly Readonly<{ id: string }>[]) {
  return found.map(({ id }) => id);
}

describe("the search of tasks", () => {
  it.each([
    { query: "ACADEMIA", where: "a word of the task", ids: ["train"] },
    { query: "alongár", where: "a word of a subtask", ids: ["train"] },
    { query: "paginas", where: "a task done", ids: ["read"] },
    { query: "conta de l", where: "words in a row", ids: ["bills"] },
    { query: "xadrez", where: "nothing", ids: [] },
  ])("spec 015, AC-17b: $query finds $where", ({ query, ids }) => {
    expect(readIds(findTasks(TASKS, query))).toEqual(ids);
  });

  it("spec 015, AC-17b: the end of the name and the start of a subtask are not words in a row", () => {
    expect(findTasks(TASKS, "academia aquecer")).toEqual([]);
  });

  it.each(["", "   ", "!!!", "🎮"])(
    "spec 015, AC-17b: %j filters nothing",
    (query) => {
      expect(findTasks(TASKS, query)).toEqual(TASKS);
    },
  );
});

describe("the search of notes", () => {
  it("spec 015, AC-17b: it ignores case and accents, and keeps the order", () => {
    expect(readIds(findNotes(NOTES, "INGLES", null))).toEqual(["errands"]);
    expect(readIds(findNotes(NOTES, "p", null))).toEqual([
      "errands",
      "corner",
      "cat",
    ]);
    expect(findNotes(NOTES, "xadrez", null)).toEqual([]);
  });

  it("spec 015, AC-17b: an archived note is found", () => {
    const archived = setArchived({ notes: NOTES, folders: [] }, "cat", true);

    expect(findNotes(archived.notes, "pixel", null)).toEqual([
      { id: "cat", text: notes.cat, folderId: "ideas", isArchived: true },
    ]);
  });

  it("spec 015, AC-17b: a note of another folder is not found", () => {
    expect(readIds(findNotes(NOTES, "pixel", "ideas"))).toEqual(["cat"]);
    expect(findNotes(NOTES, "pixel", "home")).toEqual([]);
  });

  it.each(["", "  ", "!!!"])(
    "spec 015, AC-17a, AC-17b: %j filters nothing but the folder",
    (query) => {
      expect(findNotes(NOTES, query, null)).toEqual(NOTES);
      expect(readIds(findNotes(NOTES, query, "home"))).toEqual(["corner"]);
    },
  );
});
