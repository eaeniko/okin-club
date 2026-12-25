import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LitDemo from "./lit-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

const GYM = "Go to the gym";
const BILL = "Pay the electricity bill";
const OWN_TASK = "Your way";
const SEVEN_DAYS = "7 days in a row";
const STUDY = "Study English";
const WATER = "Drink water";
const WATER_PT = "Beber água";
const LONGER_WATER = `${WATER} and walk`;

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

function taskTexts() {
  return screen
    .getAllByRole("checkbox")
    .map((box) => box.closest("label")?.textContent.trim());
}

function goTo(tab: string) {
  fireEvent.click(screen.getByRole("tab", { name: tab }));
}

// The XP of an attribute is on the Hero tab: a look there, and back to the tasks.
function readAttributeXp(name: string) {
  goTo("Hero");
  const row = screen.getByText(name, { selector: "dt" }).parentElement;
  if (!row) throw new Error(`No ${name}`);
  const xp = within(row).getByText(/^\d+ XP$/).textContent;
  goTo("Today");
  return xp;
}

// "Level 4" and "60 / 100 XP" have a number that rolls inside.
function headerText() {
  return screen.getByRole("region", { name: "Your progress" }).textContent;
}

beforeEach(() => {
  react.mockClear();
});

describe("LitDemo", () => {
  it("AC-10, AC-11: the guess follows the text while it is written", () => {
    render(<LitDemo locale="en" />);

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
      render(<LitDemo locale="en" />);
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
    render(<LitDemo locale="en" />);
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
    render(<LitDemo locale="en" />);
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
    render(<LitDemo locale="en" />);

    write(STUDY);
    press("Add");

    expect(taskTexts()).toEqual([
      STUDY,
      "Read ten pages",
      "Run 3 km",
      BILL,
      GYM,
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
    render(<LitDemo locale="en" />);

    expect(field().getAttribute("spellcheck")).toBe("false");
  });

  it("AC-10: an example fills the field", () => {
    render(<LitDemo locale="pt" />);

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
      example: STUDY,
      said: "Study English: goes to Intelligence",
    },
    { locale: "pt", example: WATER_PT, said: "Beber água: vai para Vigor" },
  ] as const)(
    "AC-17: in $locale an example says where it goes, and typing or adding says nothing",
    ({ locale, example, said }) => {
      const { container } = render(<LitDemo locale={locale} />);
      const guess = container.querySelector("[aria-live=polite]");
      const input = screen.getByRole("textbox");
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
    render(<LitDemo locale="en" />);

    write("   ");
    press("Add");

    expect(taskTexts()).toHaveLength(4);
    expect(react).not.toHaveBeenCalled();
  });

  it.each(["<b>oi</b>", "🎮"])("AC-10: %j shows as typed", (text) => {
    const { container } = render(<LitDemo locale="en" />);

    write(text);
    press("Add");

    expect(taskTexts()[0]).toBe(text);
    expect(container.querySelector("b")).toBeNull();
  });

  it("AC-10, AC-15: completing gives 20 XP and energy, and completing again gives them back", () => {
    render(<LitDemo locale="en" />);
    const readBox = () =>
      screen.getByRole<HTMLInputElement>("checkbox", { name: GYM });
    const readRow = () => readBox().closest("label > span");
    expect(readRow()?.textContent).toBe(GYM);
    expect(readAttributeXp("Strength")).toBe("40 XP");

    fireEvent.click(readBox());
    expect(readBox().checked).toBe(true);
    expect(headerText()).toContain("80 / 100 XP");
    expect(headerText()).toContain("3 / 5");
    expect(react).toHaveBeenLastCalledWith(readRow(), {
      kind: "complete",
      gain: "+20 XP",
      message:
        "Go to the gym: done, +20 XP in Strength. Level 4, 80 of 100 XP. Energy: 3.",
    });
    expect(readAttributeXp("Strength")).toBe("60 XP");

    fireEvent.click(readBox());
    expect(readBox().checked).toBe(false);
    expect(headerText()).toContain("60 / 100 XP");
    expect(headerText()).toContain("2 / 5");
    expect(react).toHaveBeenLastCalledWith(readRow(), {
      kind: "undo",
      gain: "−20 XP",
      message:
        "Go to the gym: open again, −20 XP in Strength. Level 4, 60 of 100 XP. Energy: 2.",
    });
    expect(readAttributeXp("Strength")).toBe("40 XP");
  });

  it("AC-10, AC-15: the XP that completes a level unlocks it", () => {
    render(<LitDemo locale="en" />);
    fireEvent.click(screen.getByRole("checkbox", { name: GYM }));
    const box = screen.getByRole("checkbox", {
      name: BILL,
    });

    fireEvent.click(box);

    expect(headerText()).toContain("Level 5");
    expect(react).toHaveBeenLastCalledWith(box.closest("label > span"), {
      kind: "unlock",
      gain: "Level 5",
      message:
        "Pay the electricity bill: done, +20 XP in Focus. You reached level 5! Energy: 4. Achievement earned: 7 days in a row. Achievement earned: Level 5.",
    });
  });

  it("spec 004, AC-6, AC-15: another attribute for a task, and the XP of a completed task goes along", () => {
    render(<LitDemo locale="en" />);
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
    expect(headerText()).toContain("60 / 100 XP");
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
    render(<LitDemo locale="en" />);
    const button = screen.getByRole("button", { name: "Add both" });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(taskTexts().slice(0, 3)).toEqual([
      "Buy fruit",
      STUDY,
      "Read ten pages",
    ]);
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
    render(<LitDemo locale="en" />);
    expect(readAchievement(SEVEN_DAYS)).toBe(false);

    goTo("Hero");
    press("Today didn't work out: use a rest day");

    expect(headerText()).toContain("7 days");
    expect(react).toHaveBeenCalledExactlyOnceWith(
      screen.getByRole("button", { name: "Rest day used: 7 days in a row" }),
      {
        kind: "unlock",
        gain: SEVEN_DAYS,
        message:
          "Rest day used. Streak: 7 days. Rest days kept: 0. Achievement earned: 7 days in a row.",
      },
    );
    expect(readAchievement(SEVEN_DAYS)).toBe(true);
  });

  it("spec 004, AC-11: only the first task of the person earns it", () => {
    render(<LitDemo locale="en" />);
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
    render(<LitDemo locale="en" />);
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
      names: ["Today", "Hero", "Achievements", "Mode"],
      progress: "Your progress",
    },
    {
      locale: "pt",
      bar: "Telas do LIT",
      names: ["Hoje", "Herói", "Conquistas", "Modo"],
      progress: "Seu progresso",
    },
  ] as const)(
    "spec 004, AC-5: in $locale it opens on the first of its tabs, and the header is on every one",
    ({ locale, bar, names, progress }) => {
      render(<LitDemo locale={locale} />);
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
        expect(screen.getByRole("region", { name: progress })).toBeDefined();
      }
    },
  );

  it("spec 004, AC-4: a finished task, and the one being written with its attribute, are still there after another tab", () => {
    render(<LitDemo locale="en" />);
    fireEvent.click(screen.getByRole("checkbox", { name: GYM }));
    write(WATER);
    fireEvent.click(screen.getByRole("radio", { name: "Focus" }));

    fireEvent.click(
      screen.getByRole("button", { name: /change the attribute of Run/ }),
    );

    goTo("Hero");
    expect(screen.queryByRole("checkbox")).toBeNull();
    goTo("Today");

    // What was only open is closed.
    expect(
      screen
        .getByRole("button", { name: /change the attribute of Run/ })
        .getAttribute("aria-expanded"),
    ).toBe("false");

    expect(
      screen.getByRole<HTMLInputElement>("checkbox", { name: GYM }).checked,
    ).toBe(true);
    expect(field().value).toBe(WATER);
    expect(chosenAttribute()).toBe("Focus");
  });

  it("spec 004, AC-10, AC-13: Relaxed applies at once, on the header and on Hero, and Challenge only when its season comes", () => {
    render(<LitDemo locale="en" />);
    expect(headerText()).toContain("Rest days kept");
    goTo("Mode");

    press("Switch now Relaxed");
    expect(headerText()).toContain("Relaxed");
    expect(headerText()).not.toContain("Rest days kept");
    press("Switch next season Challenge");
    expect(headerText()).toContain("Relaxed");

    goTo("Hero");
    expect(
      screen.queryByRole("button", {
        name: "Today didn't work out: use a rest day",
      }),
    ).toBeNull();
  });
});
