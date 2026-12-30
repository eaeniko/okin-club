import {
  act,
  fireEvent,
  render,
  screen,
  within,
  type ByRoleOptions,
} from "@testing-library/react";
import { Fragment } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import LitDemo from "./lit-demo";
import { startsWith } from "../../../../tests/starts-with";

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

function press(name: ByRoleOptions["name"]) {
  fireEvent.click(screen.getByRole("button", { name }));
}

// Its words, and nothing else, open a task.
function openTask(name: string) {
  fireEvent.click(
    screen.getByRole("button", { name: startsWith(`Edit ${name}`) }),
  );
}

// An option of the open panel, and the one of its choices.
function choose(option: string, choice: string) {
  fireEvent.click(
    screen.getByRole("button", { name: startsWith(`${option} `) }),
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
  const panel = within(screen.getByRole("dialog"));
  const row = panel.getByText(name).closest("dt")?.parentElement;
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

function readStreak() {
  return screen.getByText("days in a row").nextElementSibling?.textContent;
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

    goTo("Assistant");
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

describe("the achievements of an action", () => {
  function readAchievement(name: string) {
    openProfile();
    press(/^Achievements /);
    const list = within(screen.getByRole("list", { name: "Achievements" }));
    const text = list.getByText(name).closest("li")?.textContent ?? "";
    goTo("Today");
    return text.endsWith("Earned");
  }

  it("spec 004, AC-10, AC-11: a rest today earns the seven days, and the message names it", () => {
    renderLit();
    expect(readAchievement(SEVEN_DAYS)).toBe(false);

    openProfile();
    press("Not today: use a rest day");

    expect(readStreak()).toBe("7");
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
      names: ["Today", "Notes", "Assistant"],
      level: /^Level 4/,
      create: "Create",
    },
    {
      locale: "pt",
      bar: "Telas do LIT",
      names: ["Hoje", "Anotações", "Assistente"],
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

    goTo("Assistant");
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
    expect(screen.getByText("rest day kept")).toBeDefined();

    press(/^Mode /);
    press("Switch now Relaxed");
    press("Back");
    expect(screen.queryByText("rest day kept")).toBeNull();
    expect(
      screen.queryByRole("button", {
        name: "Not today: use a rest day",
      }),
    ).toBeNull();
    press("Mode Relaxed");
    press("Switch next season Challenge");
    press("Back");
    expect(screen.getByRole("button", { name: "Mode Relaxed" })).toBeDefined();
  });

  it("spec 015, AC-5: the effects are in the profile", () => {
    renderLit();
    openProfile();

    press("Effects Anime");
    const effects = within(screen.getByRole("group", { name: "Effects" }));

    expect(effects.getAllByRole("button")).toHaveLength(3);
  });
});

// The tasks of the screen, each after the title of its group when it is the first one there.
function readList() {
  const list = screen.getByRole("list", { name: "Your tasks" });
  return [...list.children].flatMap((row) =>
    ["h4", "button span:nth-child(2)"].flatMap(
      (part) => row.querySelector(part)?.textContent ?? [],
    ),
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

  it("AC-17b: during a search the quest of the week is not there", () => {
    renderLit();
    const readQuest = () =>
      screen.queryByRole("heading", { name: "Quest of the week" }) !== null;
    expect(readQuest()).toBe(true);

    for (const value of ["read", "zebra"]) {
      searchFor(value);
      expect(readQuest()).toBe(false);
    }
    searchFor("");
    expect(readQuest()).toBe(true);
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

  it("AC-17b: in a search, a task of tomorrow says so on its row; without one, the title of its group does", () => {
    renderLit();
    createTask(STUDY, [["When", "Tomorrow"]]);
    const readRowOf = (text: string) =>
      screen.getByRole("button", { name: startsWith(`Edit ${text}`) })
        .textContent;
    expect(readRowOf(STUDY)).not.toContain("Tomorrow");

    searchFor("e");
    expect(readRowOf(STUDY)).toContain("Tomorrow");
    expect(readRowOf(BILL)).not.toContain("Tomorrow");
  });

  it("the list is of the person and not only of today, and only the tasks count in it", () => {
    renderLit();
    const list = within(screen.getByRole("list", { name: "Your tasks" }));
    const readTitles = () =>
      list
        .getAllByRole("listitem")
        .filter((item) => !item.closest("li li"))
        .map((item) => item.querySelector("h4")?.textContent);

    expect(readTitles()).toEqual(["To do", undefined, "Done", undefined]);
    expect(list.getAllByRole("heading", { level: 4 })).toHaveLength(2);
    searchFor("read");
    expect(readTitles()).toEqual(["1 task"]);
  });
});

describe("spec 015, AC-17b: Esc anywhere on Today", () => {
  const search = () =>
    screen.getByRole<HTMLInputElement>("textbox", { name: SEARCH });
  const pressEsc = (place: Element) =>
    fireEvent.keyDown(place, { key: "Escape" });

  beforeEach(() => {
    renderLit();
    fireEvent.change(search(), { target: { value: "read" } });
  });

  it("on a result clears the search, keeps the demo and leaves the focus there; the next one is the demo's", () => {
    const box = taskBox(READ);
    box.focus();

    expect(pressEsc(box)).toBe(false);

    expect(search().value).toBe("");
    expect(taskTexts()).toHaveLength(4);
    expect(document.activeElement).toBe(box);
    expect(pressEsc(box)).toBe(true);
  });

  it.each([
    ["the title", () => screen.getByRole("heading", { name: "Today" })],
    ["the navigation", () => screen.getByRole("tab", { name: "Today" })],
    ["the header", () => screen.getByRole("button", { name: /^Reminders/ })],
    ["nothing at all", () => document.body],
  ])("on %s clears it too, once", (_, find) => {
    expect(pressEsc(find())).toBe(false);
    expect(search().value).toBe("");
    expect(pressEsc(find())).toBe(true);
  });

  it.each(["Clear", "Clear the search"])(
    "on %s, which goes away with the search, gives the focus to the field",
    (name) => {
      fireEvent.change(search(), { target: { value: "zebra" } });
      const button = screen.getByRole("button", { name });
      button.focus();

      expect(pressEsc(button)).toBe(false);

      expect(document.activeElement).toBe(search());
    },
  );

  it("an open menu takes its own Esc first", () => {
    press("Create");

    expect(pressEsc(screen.getAllByRole("menuitem")[0] ?? document.body)).toBe(
      false,
    );

    expect(screen.queryByRole("menu")).toBeNull();
    expect(search().value).toBe("read");
  });

  it("under an open panel the Esc is the panel's, wherever the focus is", () => {
    openTask(READ);

    for (const place of [field(), document.body])
      expect(pressEsc(place)).toBe(true);

    expect(search().value).toBe("read");
  });

  it("the Esc that ends a word in a Japanese or Chinese keyboard is not an answer", () => {
    expect(
      fireEvent.keyDown(search(), { key: "Escape", isComposing: true }),
    ).toBe(true);
    expect(search().value).toBe("read");
  });

  it("a search left in Today does not take the Esc of another screen", () => {
    goTo("Assistant");

    expect(pressEsc(screen.getByRole("tab", { name: "Assistant" }))).toBe(true);
    goTo("Today");
    expect(search().value).toBe("read");
  });
});

describe("spec 015: a day with no task", () => {
  it.each([
    {
      locale: "en",
      names: [BILL, GYM, READ, RUN],
      edit: ["Edit", "When", "Tomorrow", "Save"],
      note: "Nothing for today",
      count: /of 0 done/,
    },
    {
      locale: "pt",
      names: [
        "Pagar a conta de luz",
        "Ir à academia",
        "Ler dez páginas",
        "Correr 3 km",
      ],
      edit: ["Editar", "Quando", "Amanhã", "Salvar"],
      note: "Nada para hoje",
      count: /de 0 feitas/,
    },
  ] as const)(
    "in $locale it says so, with no count and no bar",
    ({ locale, names, edit: [edit, when, tomorrow, save], note, count }) => {
      const { container } = renderLit(locale);
      const countBars = () => container.querySelectorAll(".springy-bar").length;
      const before = countBars();

      for (const name of names) {
        press(startsWith(`${edit} ${name}`));
        choose(when, tomorrow);
        press(save);
      }

      expect(screen.getByText(note)).toBeDefined();
      expect(screen.queryByText(count)).toBeNull();
      expect(countBars()).toBe(before - 1);
    },
  );
});

describe("spec 015: where a screen starts", () => {
  const FAR_DOWN = 300;

  function renderInScroller() {
    const { container } = render(
      <div data-demo-scroller>
        <LitDemo locale="en" effectsTexts={EFFECTS_TEXTS} />
      </div>,
    );
    const scroller = container.querySelector("[data-demo-scroller]");
    if (!scroller) throw new Error("No scroller");
    scroller.scrollTop = FAR_DOWN;
    return scroller;
  }

  it("another screen starts at its top", () => {
    const scroller = renderInScroller();

    goTo("Notes");
    expect(scroller.scrollTop).toBe(0);
  });

  it("so do the achievements, and the screen under them", () => {
    const scroller = renderInScroller();
    openProfile();
    press(/^Achievements/);
    expect(scroller.scrollTop).toBe(0);

    scroller.scrollTop = FAR_DOWN;
    press("Back to your profile");
    expect(scroller.scrollTop).toBe(0);
  });

  it("the name of the open screen goes back to its top, and the focus stays where it is", () => {
    const scroller = renderInScroller();
    const box = taskBox(READ);
    box.focus();

    goTo("Today");

    expect(scroller.scrollTop).toBe(0);
    expect(document.activeElement).toBe(box);
  });

  it("a task saved on its own screen does not send it to the top, and one saved from another does; both rows are scrolled to", () => {
    const scroller = renderInScroller();
    openTask(READ);
    press("Save");
    expect(scroller.scrollTop).toBe(FAR_DOWN);
    waitForAnswer();
    expect(scrollIntoView).toHaveBeenCalledOnce();

    goTo("Notes");
    scroller.scrollTop = FAR_DOWN;
    createTask(STUDY);
    expect(scroller.scrollTop).toBe(0);
    waitForAnswer();
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });

  it("the content of the achievements has their name, and the screen under them stays chosen", () => {
    renderLit();
    expect(screen.getByRole("tabpanel", { name: "Today" })).toBeDefined();

    openProfile();
    press(/^Achievements/);

    expect(
      screen.getByRole("tabpanel", { name: "Achievements" }),
    ).toBeDefined();
    expect(screen.getByRole("tab", { selected: true }).textContent).toBe(
      "Today",
    );
  });
});
