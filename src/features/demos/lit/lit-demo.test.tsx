import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Fragment } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
const WATER_PT = "Beber água";
const LONGER_WATER = `${WATER} and walk`;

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
    name: "What's on for today?",
  });
}

function write(text: string) {
  fireEvent.change(field(), { target: { value: text } });
}

function press(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function chosenAttribute(group = "Goes to") {
  const choices = within(screen.getByRole("group", { name: group }));
  return choices.getByRole("radio", { checked: true }).closest("label")
    ?.textContent;
}

// The boxes of the tasks, in the order of the screen, without the ones of their subtasks.
function taskBoxes() {
  return screen
    .getAllByRole<HTMLInputElement>("checkbox")
    .filter((box) => !box.closest("li li"));
}

const taskTexts = () =>
  taskBoxes().map(({ labels }) => labels?.[0]?.textContent);
const readRow = (box: Element) => box.closest(".press");

function taskBox(name: string) {
  return screen.getByRole<HTMLInputElement>("checkbox", { name });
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

beforeEach(() => {
  react.mockClear();
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

describe("LitDemo", () => {
  it("AC-10, AC-11: the guess follows the text while it is written", () => {
    renderLit();
    openNewTask();

    write("Study");
    expect(chosenAttribute()).toBe("Intelligence");
    write(WATER);
    expect(chosenAttribute()).toBe("Vigor");
    write("   ");
    expect(screen.queryByRole("group", { name: "Goes to" })).toBeNull();
  });

  it.each(["Strength", "Intelligence", "Focus"])(
    "AC-10: one tap corrects the guess to %s, the task keeps it while its text changes, and the next one is guessed again",
    (corrected) => {
      renderLit();
      openNewTask();
      write(WATER);

      fireEvent.click(screen.getByRole("radio", { name: corrected }));
      expect(chosenAttribute()).toBe(corrected);
      write(LONGER_WATER);
      expect(chosenAttribute()).toBe(corrected);
      press("Add");

      expect(taskTexts()[0]).toBe(LONGER_WATER);
      expect(
        screen.getByRole("button", {
          name: `${corrected} change the attribute of Drink water and walk`,
        }),
      ).toBeDefined();
      expect(react).toHaveBeenCalledExactlyOnceWith(
        screen.getByRole("button", { name: "Add" }),
        {
          kind: "unlock",
          gain: OWN_TASK,
          message: `Task added to ${corrected}: Drink water and walk. Achievement earned: Your way.`,
        },
      );
      write(WATER);
      expect(chosenAttribute()).toBe("Vigor");
    },
  );

  it("AC-10: another task in the field, an example or an emptied field, is guessed again", () => {
    renderLit();
    openNewTask();
    write(WATER);
    fireEvent.click(screen.getByRole("radio", { name: "Focus" }));

    press(STUDY);
    expect(chosenAttribute()).toBe("Intelligence");
    fireEvent.click(screen.getByRole("radio", { name: "Focus" }));
    write("");
    write("Run");
    expect(chosenAttribute()).toBe("Vigor");
  });

  it("AC-10, AC-17: the field is described by the attribute the task goes to", () => {
    renderLit();
    openNewTask();
    const readDescription = () =>
      (field().getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
        .join(" ");

    expect(readDescription()).toBe("LIT picks the attribute from your words.");
    write(WATER);
    expect(readDescription()).toBe("Goes to Vigor");
  });

  it("AC-10, AC-15: a written task comes first in the list, with its reaction, and the field empties", () => {
    renderLit();
    openNewTask();

    write(STUDY);
    press("Add");

    expect(taskTexts()).toEqual([
      STUDY,
      BILL,
      GYM,
      "Read ten pages",
      "Run 3 km",
    ]);
    expect(field().value).toBe("");
    expect(react).toHaveBeenCalledExactlyOnceWith(
      screen.getByRole("button", { name: "Add" }),
      {
        kind: "unlock",
        gain: OWN_TASK,
        message:
          "Task added to Intelligence: Study English. Achievement earned: Your way.",
      },
    );
  });

  it("AC-9: a spell checker that works online never gets the text", () => {
    renderLit();
    openNewTask();

    expect(field().getAttribute("spellcheck")).toBe("false");
  });

  it("AC-10: an example fills the field", () => {
    renderLit("pt");
    openNewTask("Criar", "Nova tarefa");

    press(WATER_PT);

    expect(
      screen.getByRole<HTMLInputElement>("textbox", {
        name: "O que tem para hoje?",
      }).value,
    ).toBe(WATER_PT);
    expect(chosenAttribute("Vai para")).toBe("Vigor");
  });

  it.each([
    {
      locale: "en",
      menu: ["Create", "New task"],
      example: STUDY,
      said: "Study English: goes to Intelligence",
    },
    {
      locale: "pt",
      menu: ["Criar", "Nova tarefa"],
      example: WATER_PT,
      said: "Beber água: vai para Vigor",
    },
  ] as const)(
    "AC-17: in $locale an example says where it goes, and typing or adding says nothing",
    ({ locale, menu, example, said }) => {
      renderLit(locale);
      openNewTask(...menu);
      const panel = screen.getByRole("dialog");
      const guess = panel.querySelector("[aria-live=polite]");
      const input = within(panel).getByRole("textbox");
      const button = screen.getByRole("button", { name: example });
      expect(guess?.textContent).toBe("");

      button.focus();
      fireEvent.click(button);
      expect(guess?.textContent).toBe(said);
      expect(document.activeElement).toBe(button);

      fireEvent.change(input, { target: { value: `${example} a` } });
      expect(guess?.textContent).toBe("");
      fireEvent.click(button);
      fireEvent.submit(input);
      expect(guess?.textContent).toBe("");
    },
  );

  it("AC-10: only spaces add nothing", () => {
    renderLit();
    openNewTask();

    write("   ");
    press("Add");

    expect(taskTexts()).toHaveLength(4);
    expect(react).not.toHaveBeenCalled();
  });

  it.each(["<b>oi</b>", "🎮"])("AC-10: %j shows as typed", (text) => {
    const { container } = renderLit();
    openNewTask();

    write(text);
    press("Add");

    expect(taskTexts()[0]).toBe(text);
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

  it("spec 004, AC-6, AC-15: another attribute for a task, and the XP of a completed task goes along", () => {
    renderLit();
    const chip = screen.getByRole("button", {
      name: "Intelligence change the attribute of Read ten pages",
    });

    fireEvent.click(chip);
    fireEvent.click(
      within(
        screen.getByRole("group", {
          name: "Not this one? Pick the right one:",
        }),
      ).getByRole("button", { name: "Vigor" }),
    );

    expect(chip.textContent).toContain("Vigor");
    expect(readLevel()).toBe(LEVEL_4);
    expect(react).toHaveBeenCalledExactlyOnceWith(chip, {
      kind: "unlock",
      gain: "I know myself",
      message:
        "Read ten pages: now in Vigor. Achievement earned: I know myself.",
    });
    expect(readAttributeXp("Intelligence")).toBe("40 XP");
    expect(readAttributeXp("Vigor")).toBe("60 XP");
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
    expect(
      screen.getByRole("button", {
        name: "Vigor change the attribute of Buy fruit",
      }),
    ).toBeDefined();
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

  it("spec 004, AC-11: only the first task of the person earns it", () => {
    renderLit();
    openNewTask();
    write(STUDY);
    press("Add");
    write(WATER);
    press("Add");

    expect(react).toHaveBeenLastCalledWith(
      screen.getByRole("button", { name: "Add" }),
      {
        kind: "save",
        gain: "Vigor",
        message: "Task added to Vigor: Drink water.",
      },
    );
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
      names: ["Today", "Achievements"],
      level: /^Level 4/,
      create: "Create",
    },
    {
      locale: "pt",
      bar: "Telas do LIT",
      names: ["Hoje", "Conquistas"],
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
    fireEvent.click(screen.getByRole("radio", { name: "Focus" }));
    closePanel("New task");
    fireEvent.change(screen.getByRole("textbox", { name: "Search tasks" }), {
      target: { value: "gym" },
    });

    goTo("Achievements");
    expect(screen.queryByRole("checkbox")).toBeNull();
    goTo("Today");

    expect(taskTexts()).toEqual([GYM]);
    expect(taskBox(GYM).checked).toBe(true);
    openNewTask();
    expect(field().value).toBe(WATER);
    expect(chosenAttribute()).toBe("Focus");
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
        item.querySelector("h4, label")?.textContent ?? item.textContent,
    );
}

describe("spec 015: Today", () => {
  const search = () => screen.getByRole("textbox", { name: "Search tasks" });
  const searchFor = (value: string) => {
    fireEvent.change(search(), { target: { value } });
  };
  const READ = "Read ten pages";
  const RUN = "Run 3 km";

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
    vi.useFakeTimers();
    try {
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
    } finally {
      vi.useRealTimers();
    }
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
