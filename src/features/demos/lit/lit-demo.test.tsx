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

const GYM = "Go to the gym";
const BILL = "Pay the electricity bill";
const OWN_TASK = "Your way";
const SEVEN_DAYS = "7 days in a row";
const STUDY = "Study English";
const WATER = "Drink water";
const READ = "Read ten pages";
const RUN = "Run 3 km";
const PARK = "Go to the park";
const MORE = "More options";
const SEARCH = "Search tasks";
const NEW_TASK = "New task";
const EDIT_TASK = "Edit task";

const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};

function renderLit(locale: Locale = "en") {
  return render(<LitDemo locale={locale} effectsTexts={EFFECTS_TEXTS} />);
}

function openNewTask(create = "Create", newTask = "New task") {
  fireEvent.click(screen.getByRole("button", { name: create }));
  fireEvent.click(screen.getByRole("menuitem", { name: newTask }));
}

function openProfile() {
  fireEvent.click(screen.getByRole("button", { name: /Open your profile$/ }));
}

function closePanel(name = "Your profile") {
  // As the browser does with Esc, the X and Back.
  fireEvent(screen.getByRole("dialog", { name }), new Event("close"));
}

function field() {
  return screen.getByRole<HTMLInputElement>("textbox", {
    name: "What do you want to do?",
  });
}

function write(text: string) {
  fireEvent.change(field(), { target: { value: text } });
}

function press(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

// Its words, and nothing else, open a task.
function openTask(name: string) {
  fireEvent.click(
    screen.getByRole("button", { name: new RegExp(`^Edit ${name}`) }),
  );
}

// An option of the open panel, and the one of its choices.
function choose(option: string, choice: string) {
  fireEvent.click(
    screen.getByRole("button", { name: new RegExp(`^${option} `) }),
  );
  press(choice);
}

function createTask(text: string, choices: Readonly<[string, string][]> = []) {
  openNewTask();
  write(text);
  if (choices.length > 0) press(MORE);
  for (const [option, choice] of choices) choose(option, choice);
  press("Add");
}

// What was saved in a panel answers on its row a moment after the panel leaves.
function waitForAnswer() {
  act(() => {
    vi.runAllTimers();
  });
}

// The boxes of the tasks, in the order of the screen, without the ones of their subtasks.
function taskBoxes() {
  return screen
    .getAllByRole<HTMLInputElement>("checkbox")
    .filter((box) => !box.closest("li li"));
}

const taskTexts = () =>
  taskBoxes().map((box) => box.getAttribute("aria-label"));
const readRow = (box: Element) => box.closest(".press");

function taskBox(name: string) {
  return screen.getByRole<HTMLInputElement>("checkbox", { name });
}

function readTask(name: string) {
  return taskBox(name).closest("li")?.textContent;
}

function goTo(tab: string) {
  fireEvent.click(screen.getByRole("tab", { name: tab }));
}

// The XP of an attribute is in the profile: a look there, and back to the tasks.
function readAttributeXp(name: string) {
  openProfile();
  const row = screen.getByText(name, { selector: "dt" }).parentElement;
  if (!row) throw new Error(`No ${name}`);
  const xp = within(row).getByText(/^\d+ XP$/).textContent;
  closePanel();
  return xp;
}

function readLevel() {
  return screen
    .getByRole("button", { name: /Open your profile$/ })
    .getAttribute("aria-label");
}

const LEVEL_4 = "Level 4, 60 of 100 XP. Open your profile";

const scrollIntoView = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  react.mockClear();
  scrollIntoView.mockClear();
  // jsdom draws nothing, so it has nowhere to scroll to.
  Element.prototype.scrollIntoView = scrollIntoView;
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
});

describe("LitDemo", () => {
  it("spec 015, AC-11: a new task comes first in the list; the panel closes, and the answer comes after it, on the row", () => {
    renderLit();
    openNewTask();
    write(STUDY);

    fireEvent.submit(field());

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(taskTexts()).toEqual([STUDY, BILL, GYM, READ, RUN]);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Create" }),
    );
    expect(react).not.toHaveBeenCalled();
    waitForAnswer();
    expect(react).toHaveBeenCalledExactlyOnceWith(readRow(taskBox(STUDY)), {
      kind: "unlock",
      gain: OWN_TASK,
      message:
        "Task added to Intelligence: Study English. Achievement earned: Your way.",
    });
    expect(scrollIntoView).toHaveBeenCalledOnce();
  });

  it("spec 015, AC-14: a task for tomorrow answers on its row there", () => {
    renderLit();

    createTask(STUDY, [["When", "Tomorrow"]]);
    waitForAnswer();

    expect(readList().slice(3, 5)).toEqual(["Tomorrow", STUDY]);
    const [row, reaction] = react.mock.calls[0] as [Element, unknown];
    expect(row.textContent).toContain(STUDY);
    expect(reaction).toMatchObject({
      message:
        "Task added for tomorrow: Study English. Achievement earned: Your way.",
    });
  });

  it("spec 015, AC-12: a chosen attribute, a time, a repeat and subtasks are on the row", () => {
    renderLit();
    openNewTask();
    write(WATER);
    press(MORE);
    choose("Reminder", "08:00");
    choose("Repeat", "Every day");
    press("Subtasks Add");
    fireEvent.change(screen.getByRole("textbox", { name: "Subtask 1" }), {
      target: { value: "Fill the bottle" },
    });
    press("Back");
    choose("Attribute", "Focus");
    press("Add");

    expect(taskBox("Fill the bottle").checked).toBe(false);
    for (const text of [
      "Focus",
      "Reminder: 08:00",
      "Repeats every day",
      "Subtasks: 0 of 1",
    ])
      expect(readTask(WATER)).toContain(text);
  });

  it("spec 015: only spaces add nothing, and the panel stays", () => {
    renderLit();
    openNewTask();

    write("   ");
    press("Add");
    waitForAnswer();

    expect(screen.getByRole("dialog", { name: NEW_TASK })).toBeDefined();
    expect(react).not.toHaveBeenCalled();
    closePanel(NEW_TASK);
    expect(taskTexts()).toHaveLength(4);
  });

  it("spec 015: a double click on Add creates one, and its rest does not press what was under the panel", () => {
    renderLit();
    openNewTask();
    write(STUDY);
    const add = screen.getByRole("button", { name: "Add" });

    fireEvent.click(add, { detail: 1 });
    fireEvent.click(add, { detail: 2 });
    fireEvent.click(screen.getByRole("button", { name: "Create" }), {
      detail: 2,
    });

    expect(taskTexts()).toHaveLength(5);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Create" }), {
      detail: 1,
    });
    expect(screen.getByRole("menu")).toBeDefined();
  });

  it("spec 015: after a task is added the panel is empty again, and closing it keeps what was written", () => {
    renderLit();
    createTask(STUDY, [["When", "Tomorrow"]]);
    openNewTask();
    expect(field().value).toBe("");
    expect(screen.getByRole("button", { name: MORE })).toBeDefined();

    write(WATER);
    closePanel(NEW_TASK);
    openTask(GYM);
    expect(field().value).toBe(GYM);
    closePanel(EDIT_TASK);
    openNewTask();
    expect(field().value).toBe(WATER);
  });

  it("spec 015: a task added in a search clears it, and one added in another screen shows Today", () => {
    renderLit();
    const search = () =>
      screen.getByRole<HTMLInputElement>("textbox", { name: SEARCH });
    fireEvent.change(search(), { target: { value: "gym" } });

    createTask(STUDY);
    expect(search().value).toBe("");
    expect(taskTexts()).toHaveLength(5);

    goTo("Achievements");
    createTask(WATER);
    expect(screen.getByRole("tab", { selected: true }).textContent).toBe(
      "Today",
    );
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "Today" }),
    );
    waitForAnswer();
    expect(react).toHaveBeenLastCalledWith(readRow(taskBox(WATER)), {
      kind: "save",
      gain: "Vigor",
      message: "Task added to Vigor: Drink water.",
    });
  });

  it.each(["<b>oi</b>", "🎮"])("AC-10: %j shows as typed", (text) => {
    const { container } = renderLit();

    createTask(text);

    expect(taskTexts()[0]).toBe(text);
    expect(container.querySelector("li")?.parentElement?.textContent).toContain(
      text,
    );
    expect(container.querySelector("b")).toBeNull();
  });

  it("AC-10, AC-15: completing gives 20 XP and energy, and completing again gives them back", () => {
    renderLit();
    expect(readLevel()).toBe(LEVEL_4);
    expect(readAttributeXp("Strength")).toBe("40 XP");

    fireEvent.click(taskBox(GYM));
    expect(taskBox(GYM).checked).toBe(true);
    expect(readLevel()).toBe("Level 4, 80 of 100 XP. Open your profile");
    expect(react).toHaveBeenLastCalledWith(readRow(taskBox(GYM)), {
      kind: "complete",
      gain: "+20 XP",
      message:
        "Go to the gym: done, +20 XP in Strength. Level 4, 80 of 100 XP. Energy: 3.",
    });
    expect(readAttributeXp("Strength")).toBe("60 XP");

    fireEvent.click(taskBox(GYM));
    expect(taskBox(GYM).checked).toBe(false);
    expect(readLevel()).toBe(LEVEL_4);
    expect(react).toHaveBeenLastCalledWith(readRow(taskBox(GYM)), {
      kind: "undo",
      gain: "−20 XP",
      message:
        "Go to the gym: open again, −20 XP in Strength. Level 4, 60 of 100 XP. Energy: 2.",
    });
    expect(readAttributeXp("Strength")).toBe("40 XP");
  });

  it("AC-10, AC-15: the XP that completes a level unlocks it", () => {
    renderLit();
    fireEvent.click(taskBox(GYM));

    fireEvent.click(taskBox(BILL));

    expect(readLevel()).toBe("Level 5, 0 of 100 XP. Open your profile");
    expect(react).toHaveBeenLastCalledWith(readRow(taskBox(BILL)), {
      kind: "unlock",
      gain: "Level 5",
      message:
        "Pay the electricity bill: done, +20 XP in Focus. You reached level 5! Energy: 4. Achievement earned: 7 days in a row. Achievement earned: Level 5.",
    });
  });

  it("spec 015, AC-13: another attribute chosen for a task is a correction, and the XP of a done task goes along", () => {
    renderLit();
    openTask(READ);

    choose("Attribute", "Vigor");
    press("Save");
    waitForAnswer();

    expect(readTask(READ)).toContain("Vigor");
    expect(readLevel()).toBe(LEVEL_4);
    expect(react).toHaveBeenCalledExactlyOnceWith(readRow(taskBox(READ)), {
      kind: "unlock",
      gain: "I know myself",
      message:
        "Read ten pages: now in Vigor. Achievement earned: I know myself.",
    });
    expect(readAttributeXp("Intelligence")).toBe("40 XP");
    expect(readAttributeXp("Vigor")).toBe("60 XP");
  });
});

describe("spec 015, AC-13: a task that is edited", () => {
  function rename(before: string, after: string) {
    openTask(before);
    write(after);
    press("Save");
  }

  it("has its words opened with Save, and gives the focus back to them", () => {
    renderLit();
    const words = screen.getByRole("button", { name: /^Edit Go to the gym/ });
    words.focus();
    fireEvent.click(words);
    const panel = within(screen.getByRole("dialog", { name: EDIT_TASK }));

    expect(field().value).toBe(GYM);
    expect(panel.getByRole("button", { name: "Subtasks 3" })).toBeDefined();
    expect(
      panel.getByRole("button", { name: "Attribute Strength · automatic" }),
    ).toBeDefined();
    write(PARK);
    press("Save");
    waitForAnswer();

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(taskTexts()).toContain(PARK);
    expect(document.activeElement).toBe(words);
    expect(react).toHaveBeenCalledOnce();
  });

  it("keeps a chosen attribute when its name changes, and an automatic one follows the words", () => {
    renderLit();
    openTask(GYM);
    choose("Attribute", "Focus");
    press("Save");

    rename(GYM, STUDY);
    expect(readTask(STUDY)).toContain("Focus");
    waitForAnswer();
    expect(react).toHaveBeenLastCalledWith(readRow(taskBox(STUDY)), {
      kind: "save",
      message: "Study English: saved.",
    });

    rename(BILL, WATER);
    expect(readTask(WATER)).toContain("Vigor");
    waitForAnswer();
    expect(react).toHaveBeenLastCalledWith(readRow(taskBox(WATER)), {
      kind: "next",
      gain: "Vigor",
      message: "Drink water: now in Vigor.",
    });
  });

  it("gives its XP back when it was done and goes to tomorrow", () => {
    renderLit();
    openTask(RUN);
    choose("When", "Tomorrow");
    press("Save");
    waitForAnswer();

    expect(readList()).toEqual([
      "To do",
      BILL,
      GYM,
      "Tomorrow",
      RUN,
      "Done",
      READ,
    ]);
    expect(react.mock.calls[0]?.[1]).toEqual({
      kind: "undo",
      gain: "−20 XP",
      message:
        "Run 3 km: open again, −20 XP in Vigor. Level 4, 40 of 100 XP. Energy: 1.",
    });
  });

  it("keeps what was not saved, for that task only, and a subtask done meanwhile stays done", () => {
    renderLit();
    openTask(GYM);
    write(PARK);
    closePanel(EDIT_TASK);
    expect(taskTexts()).toContain(GYM);
    fireEvent.click(taskBox("Weights"));

    openTask(BILL);
    expect(field().value).toBe(BILL);
    closePanel(EDIT_TASK);
    openTask(GYM);
    expect(field().value).toBe(PARK);
    press("Save");
    expect(taskBox("Weights").checked).toBe(true);
  });

  it("stays in a search that still finds it, and clears one that does not", () => {
    renderLit();
    const search = () =>
      screen.getByRole<HTMLInputElement>("textbox", { name: SEARCH });
    fireEvent.change(search(), { target: { value: "gym" } });

    rename(GYM, `${GYM} early`);
    expect(search().value).toBe("gym");
    rename(`${GYM} early`, "Swim");
    expect(search().value).toBe("");
    expect(taskTexts()).toContain("Swim");
  });

  it("is not closed by the rest of the double click that opened it", () => {
    renderLit();
    const words = screen.getByRole("button", { name: /^Edit Go to the gym/ });
    fireEvent.click(words, { detail: 1 });
    const dialog = screen.getByRole<HTMLDialogElement>("dialog");
    const close = vi.fn();
    dialog.close = close;

    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog, { detail: 2 });
    expect(close).not.toHaveBeenCalled();

    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog, { detail: 1 });
    expect(close).toHaveBeenCalledOnce();
  });
});

describe("the planned assistant", () => {
  it("spec 004, AC-8, AC-15: both tasks enter the list once, in the attribute the same guess gives", () => {
    renderLit();
    const button = screen.getByRole("button", { name: "Add both" });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(taskTexts().slice(0, 3)).toEqual(["Buy fruit", STUDY, BILL]);
    expect(taskTexts()).toHaveLength(6);
    expect(readTask("Buy fruit")).toContain("Vigor");
    expect(react).toHaveBeenCalledExactlyOnceWith(button, {
      kind: "save",
      gain: "+2",
      message:
        "Two tasks added: Buy fruit (Vigor) and Study English (Intelligence).",
    });
  });
});

describe("the achievements of an action", () => {
  function readAchievement(name: string) {
    goTo("Achievements");
    const text = screen.getByText(name).closest("li")?.textContent ?? "";
    goTo("Today");
    return text.endsWith("Earned");
  }

  it("spec 004, AC-10, AC-11: a rest today earns the seven days, and the message names it", () => {
    renderLit();
    expect(readAchievement(SEVEN_DAYS)).toBe(false);

    openProfile();
    press("Today didn't work out: use a rest day");

    const progress = screen.getByRole("region", { name: "Your progress" });
    expect(progress.textContent).toContain("7 days");
    expect(react).toHaveBeenCalledExactlyOnceWith(
      screen.getByRole("button", { name: "Rest day used: 7 days in a row" }),
      {
        kind: "unlock",
        gain: SEVEN_DAYS,
        message:
          "Rest day used. Streak: 7 days. Rest days kept: 0. Achievement earned: 7 days in a row.",
      },
    );
    closePanel();
    expect(readAchievement(SEVEN_DAYS)).toBe(true);
  });

  it("spec 004, AC-11: undoing the action takes the achievement back", () => {
    renderLit();
    fireEvent.click(screen.getByRole("checkbox", { name: GYM }));
    fireEvent.click(screen.getByRole("checkbox", { name: BILL }));
    expect(readAchievement("Level 5")).toBe(true);

    fireEvent.click(screen.getByRole("checkbox", { name: GYM }));

    expect(readAchievement("Level 5")).toBe(false);
  });
});

describe("the screens of LIT", () => {
  it.each([
    {
      locale: "en",
      bar: "LIT screens",
      names: ["Today", "Notes", "Achievements"],
      level: /^Level 4/,
      create: "Create",
    },
    {
      locale: "pt",
      bar: "Telas do LIT",
      names: ["Hoje", "Anotações", "Conquistas"],
      level: /^Nível 4, 60 de 100 XP\. Abrir seu perfil$/,
      create: "Criar",
    },
  ] as const)(
    "spec 015, AC-6: in $locale it opens on Today, and each screen has its title, the level and Create",
    ({ locale, bar, names, level, create }) => {
      const { container } = renderLit(locale);
      const tabs = within(
        screen.getByRole("tablist", { name: bar }),
      ).getAllByRole("tab");

      expect(tabs.map(({ textContent }) => textContent)).toEqual(names);
      expect(screen.getByRole("tab", { selected: true }).textContent).toBe(
        names[0],
      );
      for (const tab of tabs) {
        fireEvent.click(tab);
        expect(tab.getAttribute("aria-selected")).toBe("true");
        expect(
          container.querySelector("[data-screen-title]")?.textContent,
        ).toBe(tab.textContent);
        expect(screen.getByRole("button", { name: level })).toBeDefined();
        const button = screen.getByRole("button", { name: create });
        // What moves would take it out of its place.
        expect(button.closest(".enter")).toBeNull();
      }
    },
  );

  it("spec 015, AC-6: a finished task, the search and the task being written are still there after another screen", () => {
    renderLit();
    fireEvent.click(taskBox(GYM));
    openNewTask();
    write(WATER);
    press(MORE);
    choose("Attribute", "Focus");
    closePanel(NEW_TASK);
    fireEvent.change(screen.getByRole("textbox", { name: SEARCH }), {
      target: { value: "gym" },
    });

    goTo("Achievements");
    expect(screen.queryByRole("checkbox")).toBeNull();
    goTo("Today");

    expect(taskTexts()).toEqual([GYM]);
    expect(taskBox(GYM).checked).toBe(true);
    openNewTask();
    expect(field().value).toBe(WATER);
    expect(
      screen.getByRole("button", { name: "Attribute Focus" }),
    ).toBeDefined();
  });

  it("spec 004, AC-10, AC-13: Relaxed applies at once, and Challenge only when its season comes", () => {
    renderLit();
    openProfile();
    const progress = screen.getByRole("region", { name: "Your progress" });
    expect(progress.textContent).toContain("Rest days kept");

    press("Switch now Relaxed");
    expect(progress.textContent).toContain("Relaxed");
    expect(progress.textContent).not.toContain("Rest days kept");
    expect(
      screen.queryByRole("button", {
        name: "Today didn't work out: use a rest day",
      }),
    ).toBeNull();
    press("Switch next season Challenge");
    expect(progress.textContent).toContain("Relaxed");
  });

  it("spec 015, AC-5: the effects are in the profile", () => {
    renderLit();
    openProfile();

    const effects = within(screen.getByRole("group", { name: "Effects" }));

    expect(effects.getAllByRole("radio")).toHaveLength(3);
  });
});

function readList() {
  return within(screen.getByRole("list", { name: "Today's tasks" }))
    .getAllByRole("listitem")
    .filter((item) => !item.closest("li li"))
    .map(
      (item) =>
        item.querySelector("h4")?.textContent ??
        item.querySelector("button span:nth-child(2)")?.textContent,
    );
}

describe("spec 015: Today", () => {
  const search = () => screen.getByRole("textbox", { name: SEARCH });
  const searchFor = (value: string) => {
    fireEvent.change(search(), { target: { value } });
  };

  it("AC-8: the tasks are in groups, and a group with none has no title", () => {
    renderLit();
    expect(readList()).toEqual(["To do", BILL, GYM, "Done", READ, RUN]);
    expect(screen.getByText("2 of 4 done")).toBeDefined();

    for (const name of [READ, RUN]) fireEvent.click(taskBox(name));
    expect(readList()).toEqual(["To do", READ, RUN, BILL, GYM]);
    expect(screen.getByText("0 of 4 done")).toBeDefined();

    for (const name of [READ, RUN, BILL, GYM]) fireEvent.click(taskBox(name));
    expect(readList()).toEqual(["Done", READ, RUN, BILL, GYM]);
  });

  it("AC-8: a task done goes to Done, the same box with the focus still on it", () => {
    renderLit();
    const box = taskBox(BILL);
    box.focus();

    fireEvent.click(box);

    expect(readList()).toEqual(["To do", GYM, "Done", READ, RUN, BILL]);
    expect(taskBox(BILL)).toBe(box);
    expect(document.activeElement).toBe(box);
  });

  it("AC-8: the rest of a double click does not reach the task that takes the place of the one done", () => {
    renderLit();

    fireEvent.click(taskBox(BILL), { detail: 1 });
    fireEvent.click(taskBox(GYM), { detail: 2 });
    expect(taskBox(GYM).checked).toBe(false);

    fireEvent.click(taskBox(GYM), { detail: 1 });
    expect(taskBox(GYM).checked).toBe(true);
  });

  it("AC-15: the subtasks show under their task, give no XP, and are all done with it", () => {
    renderLit();
    const boxes = () =>
      ["Warm up", "Weights", "Stretch"].map((name) => taskBox(name));
    const readBoxes = () => boxes().map(({ checked }) => checked);
    expect(readBoxes()).toEqual([true, false, false]);

    fireEvent.click(taskBox("Weights"));
    expect(readBoxes()).toEqual([true, true, false]);
    expect(readLevel()).toBe(LEVEL_4);
    expect(react).toHaveBeenCalledExactlyOnceWith(readRow(taskBox("Weights")), {
      kind: "save",
      message: "Weights: done. 2 of 3 in Go to the gym.",
    });

    fireEvent.click(taskBox(GYM));
    expect(readBoxes()).toEqual([true, true, true]);
    expect(boxes().every(({ disabled }) => disabled)).toBe(true);
    fireEvent.click(taskBox(GYM));
    fireEvent.click(taskBox("Weights"));
    expect(readBoxes()).toEqual([true, false, false]);
    expect(react).toHaveBeenLastCalledWith(readRow(taskBox("Weights")), {
      kind: "undo",
      message: "Weights: open again. 1 of 3 in Go to the gym.",
    });
  });

  it("AC-17b: the search filters while it is written, and the count of the day stays", () => {
    const { container } = renderLit();

    searchFor("READ");

    expect(readList()).toEqual(["1 task", READ]);
    expect(container.querySelector("mark")?.textContent).toBe("Read");
    expect(screen.getByText("2 of 4 done")).toBeDefined();
    searchFor("weights");
    expect(readList()).toEqual(["1 task", GYM]);
  });

  it("AC-17b: a task finished while the search is on stays in it, and the count does not jump", () => {
    renderLit();
    searchFor("p");
    expect(readList()).toEqual(["2 tasks", BILL, READ]);

    fireEvent.click(taskBox(BILL));

    expect(taskBox(BILL).checked).toBe(true);
    expect(readList()).toHaveLength(3);
    expect(readList()[0]).toBe("2 tasks");
  });

  it("AC-17b: the first Esc clears the search and does not close the demo; the next one is the demo's", () => {
    renderLit();
    searchFor("read");

    // False when the key was used here: the browser then leaves the dialog open.
    expect(fireEvent.keyDown(search(), { key: "Escape" })).toBe(false);

    expect(search()).toHaveProperty("value", "");
    expect(readList()).toHaveLength(6);
    expect(fireEvent.keyDown(search(), { key: "Escape" })).toBe(true);
  });

  it.each(["Clear", "Clear the search"])(
    "AC-17b: with nothing found it says so, and %s shows every task and gives the focus to the field",
    (name) => {
      renderLit();
      expect(screen.queryByRole("button", { name })).toBeNull();
      searchFor("zebra");
      expect(screen.queryByRole("checkbox")).toBeNull();
      expect(
        screen.getByText("Nothing found", { selector: "h4" }),
      ).toBeDefined();

      press(name);

      expect(readList()).toHaveLength(6);
      expect(document.activeElement).toBe(search());
    },
  );

  it("AC-17b: what the search found is said when the person stops writing", () => {
    renderLit();
    const live = search()
      .closest("search")
      ?.querySelector("[aria-live=polite]");
    searchFor("read");
    expect(live?.textContent).toBe("");
    act(() => {
      vi.runAllTimers();
    });
    expect(live?.textContent).toBe("1 task");
  });

  it("AC-17b: during a search the quest of the week and the assistant are not there", () => {
    renderLit();
    const readOthers = () =>
      ["Quest of the week", "Assistant"].map(
        (name) => screen.queryByRole("heading", { name }) !== null,
      );
    expect(readOthers()).toEqual([true, true]);

    for (const value of ["read", "zebra"]) {
      searchFor(value);
      expect(readOthers()).toEqual([false, false]);
    }
    searchFor("");
    expect(readOthers()).toEqual([true, true]);
  });

  it("AC-24b: each task has its attribute by name, and one with a time says what it is", () => {
    renderLit();
    const bill = taskBox(BILL).closest("li");

    expect(bill?.textContent).toContain("Focus");
    expect(bill?.textContent).toContain("Reminder: 19:00");
    expect(taskBox(GYM).closest("li")?.textContent).toContain(
      "Subtasks: 1 of 3",
    );
  });
});
