import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Fragment } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import LitDemo from "./lit-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
  ReactionLayer: Fragment,
}));

const ERRANDS = "Today I need to buy fruit and study English.";
const CORNER = "A reading corner by the window, with the old lamp";
const CAT = "A name for the cat: Pixel";
const NEW_NOTE = "New note";
const EDIT_NOTE = "Edit note";
const NEW_TASK = "New task";
const NEW_FOLDER = "New folder";
const IDEAS = "Ideas";
const HOME = "Home";
const NO_FOLDER = "No folder";
const NOTE_FIELD = "Write your idea";
const FOLDER_FIELD = "Name of the folder";
const TASK_FIELD = "What do you want to do?";
const SEARCH = "Search notes";
const BRING_BACK = "Bring back";
const CAT_QUERY = "cat";
const TOFU = "Tofu";
const EXPANDED = "aria-expanded";
const FEED = "Feed the cat";
const DRAW = "Draw a map";
const FOLDERS_REASON = "Up to 12 folders.";
const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};

const goTo = (name: string) => {
  fireEvent.click(screen.getByRole("tab", { name }));
};

function renderNotes(locale: Locale = "en") {
  const view = render(<LitDemo locale={locale} effectsTexts={EFFECTS_TEXTS} />);
  goTo(locale === "en" ? "Notes" : "Anotações");
  return view;
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => {
  fireEvent.click(button(name));
};
const field = (name: string) =>
  screen.getByRole<HTMLInputElement>("textbox", { name });
const write = (name: string, value: string) => {
  fireEvent.change(field(name), { target: { value } });
};
const closePanel = () => {
  // As the browser does with Esc, the X and Back.
  fireEvent(screen.getByRole("dialog"), new Event("close"));
};
const create = (item: string) => {
  press("Create");
  fireEvent.click(screen.getByRole("menuitem", { name: item }));
};
const keepNote = (text: string) => {
  create(NEW_NOTE);
  write(NOTE_FIELD, text);
  press("Keep");
};
const createFolder = (name: string) => {
  press(NEW_FOLDER);
  write(FOLDER_FIELD, name);
  press("Create folder");
};
const waitForAnswer = () => {
  act(() => {
    vi.runAllTimers();
  });
};

const title = () => screen.getByRole("heading", { level: 3, name: "Notes" });
const rows = () => screen.queryAllByRole("button", { name: /^Edit / });
const readNotes = () =>
  rows().map((row) => row.querySelector("span:nth-child(2)")?.textContent);
const findRow = (text: string) => {
  const row = rows().find((words) => words.textContent.includes(text));
  if (!row) throw new Error(`No ${text}`);
  return row;
};
const readRow = (text: string) => findRow(text).closest("li")?.textContent;
const pressOnRow = (text: string, name: RegExp) => {
  const row = findRow(text).closest("li");
  if (!row) throw new Error(`No ${text}`);
  const control = within(row).getByRole("button", { name });
  fireEvent.click(control);
  return control;
};
const archive = (text: string) => pressOnRow(text, /^Archive /);
const bringBack = (text: string) => pressOnRow(text, /^Bring back/);
const archived = () => screen.queryByRole("button", { name: /^Archived/ });
const readFolders = () =>
  within(screen.getByRole("group", { name: "Folders" }))
    .getAllByRole("button")
    .map((folder) => [
      folder.textContent,
      folder.getAttribute("aria-pressed") === "true",
    ]);
const readOpenFolder = () => readFolders().find(([, isOpen]) => isOpen)?.[0];
const taskTexts = () =>
  screen.getAllByRole("checkbox").map((box) => box.getAttribute("aria-label"));

beforeEach(() => {
  vi.useFakeTimers();
  react.mockClear();
  // jsdom draws nothing, so it has nowhere to scroll to.
  Element.prototype.scrollIntoView = () => undefined;
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
});

describe("spec 015, AC-17: the notes", () => {
  it.each([
    {
      locale: "en",
      heading: "Notes",
      count: "3 notes",
      notes: [ERRANDS, CORNER, CAT],
      places: [NO_FOLDER, HOME, IDEAS],
      folders: ["All", IDEAS, HOME],
      actions: [/^Make it a task Today I need/, /^Archive Today I need/],
    },
    {
      locale: "pt",
      heading: "Anotações",
      count: "3 anotações",
      notes: [
        "Hoje eu preciso comprar fruta e estudar inglês.",
        "Um cantinho de leitura perto da janela, com a luminária antiga",
        "Nome para o gato: Pixel",
      ],
      places: ["Sem pasta", "Casa", "Ideias"],
      folders: ["Todas", "Ideias", "Casa"],
      actions: [/^Virar tarefa Hoje eu/, /^Arquivar Hoje eu/],
    },
  ] as const)(
    "in $locale it lists the three samples, newest first, each with its folder and its actions",
    ({ locale, heading, count, notes, places, folders, actions }) => {
      renderNotes(locale);

      expect(
        screen.getByRole("heading", { level: 3, name: heading }),
      ).toBeDefined();
      expect(screen.getByText(count)).toBeDefined();
      const items = screen
        .getAllByRole("listitem")
        .map(({ textContent }) => textContent);
      expect(items).toHaveLength(3);
      for (const [index, text] of notes.entries()) {
        expect(items[index]).toContain(text);
        expect(items[index]).toContain(places[index]);
      }
      for (const name of [...folders, ...actions])
        expect(button(name)).toBeDefined();
    },
  );

  it("Keep puts a new one first, with its line breaks, and answers on its row after the panel", () => {
    renderNotes();
    create(NEW_NOTE);
    expect(document.activeElement).toBe(field(NOTE_FIELD));
    expect(field(NOTE_FIELD).tagName).toBe("TEXTAREA");
    expect(field(NOTE_FIELD).maxLength).toBe(280);
    expect(field(NOTE_FIELD).getAttribute("spellcheck")).toBe("false");
    expect(field(NOTE_FIELD).getAttribute("autocomplete")).toBe("off");
    expect(screen.getByText("Nothing stays saved: it is a demo")).toBeDefined();
    write(NOTE_FIELD, "Draw a map\nof the garden");
    press("Keep");

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(readNotes()).toEqual([
      "Draw a map\nof the garden",
      ERRANDS,
      CORNER,
      CAT,
    ]);
    expect(react).not.toHaveBeenCalled();
    waitForAnswer();
    expect(react).toHaveBeenCalledExactlyOnceWith(
      findRow(DRAW).closest("[data-note]"),
      { kind: "save", message: "Note kept: Draw a map of the garden." },
    );
  });

  it("shows what was typed as text, never as HTML", () => {
    const { container } = renderNotes();

    keepNote("<b>hi</b>");

    expect(readNotes()[0]).toBe("<b>hi</b>");
    expect(container.querySelector("b")).toBeNull();
  });

  it("keeps the empty lines the person left between two", () => {
    renderNotes();

    keepNote("milk\n\n\n\nbread\n \n\ntea\n\n");

    expect(readNotes()[0]).toBe("milk\n\n\n\nbread\n \n\ntea");
  });

  it("with only spaces keeps nothing, says why and keeps the focus", () => {
    renderNotes();
    create(NEW_NOTE);
    write(NOTE_FIELD, " \n ");
    button("Keep").focus();

    press("Keep");

    const words = field(NOTE_FIELD);
    expect(words.getAttribute("aria-invalid")).toBe("true");
    const reason = document.getElementById(
      words.getAttribute("aria-describedby") ?? "",
    );
    expect(reason?.textContent).toBe("Write something first.");
    expect(document.activeElement).toBe(words);
    closePanel();
    expect(readNotes()).toHaveLength(3);
  });

  it("a double click on Keep keeps one", () => {
    renderNotes();
    create(NEW_NOTE);
    write(NOTE_FIELD, DRAW);
    const keep = button("Keep");

    fireEvent.click(keep, { detail: 1 });
    fireEvent.click(keep, { detail: 2 });

    expect(readNotes()).toHaveLength(4);
  });

  it("closing the panel keeps what was written, for the new one and for each of the list; keeping it clears", () => {
    renderNotes();
    create(NEW_NOTE);
    write(NOTE_FIELD, DRAW);
    closePanel();
    fireEvent.click(findRow(CAT));
    expect(screen.getByRole("dialog", { name: EDIT_NOTE })).toBeDefined();
    expect(field(NOTE_FIELD).value).toBe(CAT);
    write(NOTE_FIELD, TOFU);
    closePanel();
    expect(readNotes()).toContain(CAT);

    create(NEW_NOTE);
    expect(field(NOTE_FIELD).value).toBe(DRAW);
    press("Keep");
    create(NEW_NOTE);
    expect(field(NOTE_FIELD).value).toBe("");
    closePanel();
    fireEvent.click(findRow(CAT));
    expect(field(NOTE_FIELD).value).toBe(TOFU);
    press("Keep");
    expect(readNotes()).toEqual([DRAW, ERRANDS, CORNER, TOFU]);
  });

  it("one kept from another screen shows the notes, and clears a search that could hide it", () => {
    renderNotes();
    write(SEARCH, CAT_QUERY);
    goTo("Today");

    keepNote(DRAW);

    expect(screen.getByRole("tab", { selected: true }).textContent).toBe(
      "Notes",
    );
    expect(field(SEARCH).value).toBe("");
    expect(readNotes()[0]).toBe(DRAW);
    expect(document.activeElement).toBe(title());
  });
});

describe("spec 015, AC-17a: the folders", () => {
  it("one filters the list, and All shows everything again", () => {
    renderNotes();
    expect(readFolders()).toEqual([
      ["All", true],
      [IDEAS, false],
      [HOME, false],
      ["", false],
    ]);

    press(IDEAS);
    expect(readNotes()).toEqual([CAT]);
    expect(screen.getByText("1 note")).toBeDefined();
    expect(readOpenFolder()).toBe(IDEAS);

    goTo("Today");
    goTo("Notes");
    expect(readNotes()).toEqual([CAT]);
    press("All");
    expect(readNotes()).toHaveLength(3);
  });

  it("+ creates one and opens it, empty, and it says so", () => {
    renderNotes();
    press(NEW_FOLDER);
    expect(document.activeElement).toBe(field(FOLDER_FIELD));
    expect(field(FOLDER_FIELD).maxLength).toBe(24);
    write(FOLDER_FIELD, "  Trips ");
    fireEvent.submit(field(FOLDER_FIELD));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(readOpenFolder()).toBe("Trips");
    expect(
      screen.getByRole("heading", { name: "No notes in this folder" }),
    ).toBeDefined();
    expect(document.activeElement).toBe(button(NEW_FOLDER));
    waitForAnswer();
    expect(react).toHaveBeenCalledExactlyOnceWith(button("Trips"), {
      kind: "save",
      message: "Folder created: Trips.",
    });
  });

  it.each(["Trips", HOME])(
    "%s, new or not, opens with the search cleared, which could hide what is in it",
    (name) => {
      renderNotes();
      write(SEARCH, "zebra");

      createFolder(name);

      expect(field(SEARCH).value).toBe("");
      expect(
        screen.queryByRole("heading", { name: "Nothing found" }),
      ).toBeNull();
      expect(readOpenFolder()).toBe(name);
    },
  );

  it("a name that exists opens that one and creates nothing", () => {
    renderNotes();

    createFolder("idéas");

    expect(readFolders()).toHaveLength(4);
    expect(readOpenFolder()).toBe(IDEAS);
    waitForAnswer();
    expect(react).toHaveBeenCalledExactlyOnceWith(button(IDEAS), {
      kind: "save",
      message: "Ideas already exists, and it is open.",
    });
  });

  it("with no name creates nothing and says why, and closing keeps what was written", () => {
    renderNotes();
    createFolder("  ");
    expect(screen.getByText("Give the folder a name first.")).toBeDefined();
    write(FOLDER_FIELD, "Tri");
    closePanel();
    expect(readFolders()).toHaveLength(4);

    press(NEW_FOLDER);
    expect(field(FOLDER_FIELD).value).toBe("Tri");
    press("Create folder");
    press(NEW_FOLDER);
    expect(field(FOLDER_FIELD).value).toBe("");
  });

  it("at 12 folders the + says why it is off, and does nothing", () => {
    renderNotes();
    for (let count = 3; count <= 12; count += 1) {
      expect(screen.queryByText(FOLDERS_REASON)).toBeNull();
      createFolder(`Folder ${String(count)}`);
    }
    const plus = button(NEW_FOLDER);

    expect(plus.getAttribute("aria-disabled")).toBe("true");
    expect(
      document.getElementById(plus.getAttribute("aria-describedby") ?? "")
        ?.textContent,
    ).toBe(FOLDERS_REASON);
    fireEvent.click(plus);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a new note starts in the open one, and the panel can choose another", () => {
    renderNotes();
    press(IDEAS);
    create(NEW_NOTE);
    write(NOTE_FIELD, DRAW);
    press(`Folder: ${IDEAS}`);
    const choices = within(screen.getByRole("group", { name: "Folder" }));
    expect(
      choices
        .getAllByRole("button")
        .map((choice) => [
          choice.textContent,
          choice.getAttribute("aria-pressed"),
        ]),
    ).toEqual([
      [NO_FOLDER, "false"],
      [IDEAS, "true"],
      [HOME, "false"],
    ]);

    fireEvent.click(choices.getByRole("button", { name: HOME }));
    expect(document.activeElement).toBe(button(`Folder: ${HOME}`));
    press("Keep");

    // The list opens the folder of the note, or it would seem lost.
    expect(readOpenFolder()).toBe(HOME);
    expect(readNotes()).toEqual([DRAW, CORNER]);
  });

  it("a draft with no folder chosen follows the one that is open", () => {
    renderNotes();
    create(NEW_NOTE);
    write(NOTE_FIELD, DRAW);
    closePanel();
    press(HOME);

    create(NEW_NOTE);

    expect(field(NOTE_FIELD).value).toBe(DRAW);
    expect(button(`Folder: ${HOME}`)).toBeDefined();
  });

  it("an edited note that leaves the open folder takes the list with it; from All, the list stays", () => {
    renderNotes();
    const move = (text: string, before: string, after: string) => {
      fireEvent.click(findRow(text));
      press(`Folder: ${before}`);
      const choices = within(screen.getByRole("group", { name: "Folder" }));
      fireEvent.click(choices.getByRole("button", { name: after }));
      press("Keep");
    };
    press(IDEAS);

    move(CAT, IDEAS, NO_FOLDER);
    expect(readOpenFolder()).toBe("All");
    move(CAT, NO_FOLDER, HOME);
    expect(readOpenFolder()).toBe("All");
    expect(readRow(CAT)).toContain(HOME);
  });

  it("a folder may have the name of a choice that is there already", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => undefined);
    renderNotes();
    createFolder(NO_FOLDER);
    create(NEW_NOTE);
    press(`Folder: ${NO_FOLDER}`);

    const warnings = warn.mock.calls.map(([first]) => String(first));
    expect(warnings.filter((text) => text.includes("same key"))).toEqual([]);
    warn.mockRestore();
  });
});

describe("spec 015, AC-17b: the search of the notes", () => {
  it("looks inside the open folder, and says how many it found", () => {
    renderNotes();

    write(SEARCH, "A");
    expect(readNotes()).toEqual([ERRANDS, CORNER, CAT]);
    write(SEARCH, "pixel");
    expect(screen.getByRole("heading", { name: "1 note" })).toBeDefined();
    expect(readNotes()).toEqual([CAT]);
    press(HOME);
    expect(
      screen.getByRole("heading", { name: "Nothing found" }),
    ).toBeDefined();

    press("Clear the search");
    expect(readNotes()).toEqual([CORNER]);
    expect(document.activeElement).toBe(field(SEARCH));
  });

  it("finds an archived one, which says so and can come back from there", () => {
    renderNotes();
    archive(CAT);
    write(SEARCH, CAT_QUERY);

    expect(readRow(CAT)).toContain("Archived");
    const control = bringBack(CAT);

    expect(readRow(CAT)).not.toContain("Archived");
    expect(control.isConnected).toBe(true);
    expect(readNotes()).toEqual([CAT]);
  });

  it("the first Esc clears it and is not the demo's", () => {
    renderNotes();
    write(SEARCH, CAT_QUERY);

    expect(fireEvent.keyDown(field(SEARCH), { key: "Escape" })).toBe(false);
    expect(readNotes()).toHaveLength(3);
    expect(fireEvent.keyDown(field(SEARCH), { key: "Escape" })).toBe(true);
  });

  it("Esc on a result clears it, and the focus stays on the note, also with the archived ones open", () => {
    renderNotes();
    archive(CORNER);
    press(/^Archived/);
    for (const [text, query] of [
      [CAT, CAT_QUERY],
      [CORNER, "lamp"],
      [ERRANDS, "a"],
    ] as const) {
      write(SEARCH, query);
      const words = findRow(text);
      words.focus();

      expect(fireEvent.keyDown(words, { key: "Escape" })).toBe(false);

      expect(readNotes()).toHaveLength(3);
      expect(findRow(text)).toBe(words);
      expect(document.activeElement).toBe(words);
    }
  });

  it("Esc on an archived result that goes back to its closed group gives the focus to the field", () => {
    renderNotes();
    archive(CAT);
    write(SEARCH, CAT_QUERY);
    const words = findRow(CAT);
    words.focus();

    fireEvent.keyDown(words, { key: "Escape" });

    expect(readNotes()).toHaveLength(2);
    expect(document.activeElement).toBe(field(SEARCH));
  });

  it("the search of Today is another one", () => {
    renderNotes();
    write(SEARCH, CAT_QUERY);
    goTo("Today");
    expect(field("Search tasks").value).toBe("");
    goTo("Notes");
    expect(field(SEARCH).value).toBe(CAT_QUERY);
  });
});

describe("spec 015, AC-18: a note that becomes a task", () => {
  const LONG =
    "Ask the neighbour about the ladder and then paint the whole kitchen on Saturday";
  const CUT = "Ask the neighbour about the ladder and then paint the whole";

  it("opens a new task with its words, cut at a whole word; only Add creates it, and then the note is archived", () => {
    renderNotes();
    keepNote(LONG);
    waitForAnswer();
    react.mockClear();

    pressOnRow("Ask the", /^Make it a task/);
    expect(screen.getByRole("dialog", { name: NEW_TASK })).toBeDefined();
    expect(field(TASK_FIELD).value).toBe(CUT);
    closePanel();
    expect(readNotes()[0]).toBe(LONG);
    expect(archived()).toBeNull();

    pressOnRow("Ask the", /^Make it a task/);
    press("Add");
    expect(taskTexts()[0]).toBe(CUT);
    waitForAnswer();
    expect(react.mock.calls[0]?.[1]).toMatchObject({
      message: expect.stringMatching(
        /^Task added to .*The note is in Archived\./,
      ) as string,
    });
    goTo("Notes");
    expect(readNotes()).not.toContain(LONG);
    expect(archived()).not.toBeNull();
  });

  it("does not touch the new task that was being written", () => {
    renderNotes();
    create(NEW_TASK);
    write(TASK_FIELD, "Buy paint");
    closePanel();

    pressOnRow(CAT, /^Make it a task/);
    expect(field(TASK_FIELD).value).toBe(CAT);
    press("Add");

    create(NEW_TASK);
    expect(field(TASK_FIELD).value).toBe("Buy paint");
  });

  it("is forgotten when the panel closes: a later new task archives nothing", () => {
    renderNotes();
    pressOnRow(CAT, /^Make it a task/);
    closePanel();

    create(NEW_TASK);
    expect(field(TASK_FIELD).value).toBe("");
    write(TASK_FIELD, "Buy paint");
    press("Add");

    goTo("Notes");
    expect(readNotes()).toHaveLength(3);
    expect(archived()).toBeNull();
  });

  it("keeps what was changed in the task until the note itself changes", () => {
    renderNotes();
    pressOnRow(CAT, /^Make it a task/);
    write(TASK_FIELD, "Name the cat");
    closePanel();
    pressOnRow(CAT, /^Make it a task/);
    expect(field(TASK_FIELD).value).toBe("Name the cat");
    closePanel();

    fireEvent.click(findRow(CAT));
    write(NOTE_FIELD, FEED);
    press("Keep");
    pressOnRow(FEED, /^Make it a task/);
    expect(field(TASK_FIELD).value).toBe(FEED);
  });
});

describe("spec 015, AC-19: the archived notes", () => {
  it("are in a closed group, and Bring back returns one to its folder", () => {
    renderNotes();
    press(IDEAS);
    expect(archived()).toBeNull();

    archive(CAT);
    expect(rows()).toHaveLength(0);
    expect(archived()?.getAttribute(EXPANDED)).toBe("false");
    waitForAnswer();
    expect(react).toHaveBeenLastCalledWith(archived(), {
      kind: "save",
      message: `${CAT}: archived.`,
    });

    fireEvent.click(archived() as Element);
    expect(readNotes()).toEqual([CAT]);
    const control = bringBack(CAT);
    expect(archived()).toBeNull();
    expect(readOpenFolder()).toBe(IDEAS);
    expect(readNotes()).toEqual([CAT]);
    // The row moved and was not made again: the focus of its button goes along.
    expect(control.isConnected).toBe(true);
    waitForAnswer();
    expect(react).toHaveBeenLastCalledWith(
      findRow(CAT).closest("[data-note]"),
      {
        kind: "undo",
        message: `${CAT}: back in your notes.`,
      },
    );
  });

  it("give the focus to the next note, then to the one before, then to the title", () => {
    renderNotes();

    archive(CORNER);
    expect(document.activeElement).toBe(findRow(CAT));
    archive(CAT);
    expect(document.activeElement).toBe(findRow(ERRANDS));
    archive(ERRANDS);
    expect(document.activeElement).toBe(title());
  });

  it("count once with a double click, whose rest falls on another note or on the same button", () => {
    renderNotes();
    fireEvent.click(button(/^Archive Today/), { detail: 1 });
    fireEvent.click(button(/^Archive A reading/), { detail: 2 });
    expect(readNotes()).toEqual([CORNER, CAT]);

    fireEvent.click(archived() as Element, { detail: 1 });
    const control = button(/^Archive A name/);
    fireEvent.click(control, { detail: 1 });
    fireEvent.click(control, { detail: 2 });
    expect(readNotes()).toEqual([CORNER, ERRANDS, CAT]);
    expect(readRow(CAT)).toContain(BRING_BACK);
  });

  it("open to be edited too, and stay archived, in view", () => {
    renderNotes();
    archive(CAT);
    write(SEARCH, CAT_QUERY);
    fireEvent.click(findRow(CAT));
    write(NOTE_FIELD, TOFU);
    press("Keep");

    expect(field(SEARCH).value).toBe("");
    expect(archived()?.getAttribute(EXPANDED)).toBe("true");
    expect(readNotes()).toEqual([ERRANDS, CORNER, TOFU]);
    expect(readRow(TOFU)).toContain(BRING_BACK);
  });

  it("with no note left the screen says what one is for and offers to write one", () => {
    renderNotes();
    for (const text of [ERRANDS, CORNER, CAT]) archive(text);

    expect(screen.getByRole("heading", { name: "No notes" })).toBeDefined();
    expect(
      screen.getByText(
        "A note keeps an idea that is not a task yet. Later it can become one.",
      ),
    ).toBeDefined();
    press(NEW_NOTE);
    expect(screen.getByRole("dialog", { name: NEW_NOTE })).toBeDefined();
  });

  it("notes give no XP", () => {
    renderNotes();
    const readLevel = () => button(/^Level/).getAttribute("aria-label");
    const before = readLevel();

    keepNote(DRAW);
    archive(DRAW);

    expect(readLevel()).toBe(before);
  });
});
