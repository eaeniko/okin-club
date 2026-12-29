import { fireEvent, render, screen, within } from "@testing-library/react";
import { Fragment } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import { AchievementsScreen } from "./achievements-screen";
import LitDemo from "./lit-demo";
import { START_PACE, takeRest } from "./lit-mode";
import type { LitState } from "./lit-progress";
import { addTask, createTasks, editTask, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { NO_DETAILS } from "./task-details";

vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => () => undefined,
  ReactionLayer: Fragment,
}));

const TITLE = "Achievements";
const PROFILE = "Your profile";
const EARNED = "Earned";
const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};

const createStart = (locale: Locale): LitState => ({
  tasks: createTasks(LIT_TEXTS[locale].tasks, LIT_TEXTS[locale].subtasks),
  pace: START_PACE,
});

function renderScreen(state: Partial<LitState> = {}, locale: Locale = "en") {
  return render(
    <AchievementsScreen
      locale={locale}
      state={{ ...createStart(locale), ...state }}
      onBack={() => undefined}
      create={null}
    />,
  );
}

const readItems = (name = TITLE) =>
  within(screen.getByRole("list", { name })).getAllByRole("listitem");
const readTexts = (name?: string) =>
  readItems(name).map((item) =>
    Array.from(
      item.querySelectorAll("h4, p"),
      ({ textContent }) => textContent,
    ),
  );

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => {
  fireEvent.click(button(name));
};
const title = (name: string) => screen.getByRole("heading", { level: 3, name });
const selectedTab = () =>
  screen.getByRole("tab", { selected: true }).textContent;

beforeEach(() => {
  // jsdom draws nothing, and has no modal dialogs.
  Element.prototype.scrollIntoView = () => undefined;
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

describe("spec 015, AC-5c: the achievements", () => {
  it("each one has its name, its rarity, how to earn it and if it is earned", () => {
    renderScreen();

    expect(readTexts()).toEqual([
      ["First rest", "Common", "Use a rest day", EARNED],
      [
        "7 days in a row",
        "Rare",
        "Finish every task of today, or use a rest day",
        "Not yet",
      ],
      ["Your way", "Common", "Create a task", "Not yet"],
      ["I know myself", "Common", "Change the attribute of a task", "Not yet"],
      ["Level 5", "Epic", "Finish tasks and earn XP", "Not yet"],
    ]);
    expect(screen.getByText("1 of 5")).toBeDefined();
  });

  it("in Portuguese too", () => {
    renderScreen({}, "pt");

    expect(readTexts("Conquistas")).toEqual([
      ["Primeira folga", "Comum", "Use uma folga", "Conquistada"],
      [
        "7 dias seguidos",
        "Rara",
        "Termine todas as tarefas de hoje ou use uma folga",
        "Ainda não",
      ],
      ["Do seu jeito", "Comum", "Crie uma tarefa", "Ainda não"],
      [
        "Eu me conheço",
        "Comum",
        "Troque o atributo de uma tarefa",
        "Ainda não",
      ],
      ["Nível 5", "Épica", "Termine tarefas e ganhe XP", "Ainda não"],
    ]);
  });

  it("spec 004, AC-11: all of them are counted from the state", () => {
    const { tasks } = createStart("en");
    const own = addTask(tasks, {
      ...NO_DETAILS,
      text: "Draw",
      attribute: null,
    });
    const changed = editTask(own, "run", {
      ...NO_DETAILS,
      text: "Run 3 km",
      attribute: "focus",
    });
    renderScreen({
      tasks: toggleTask(toggleTask(changed, "train"), "bills"),
      pace: takeRest(START_PACE),
    });

    expect(readTexts().map((texts) => texts.at(-1))).toEqual(
      Array.from({ length: 5 }, () => EARNED),
    );
    expect(screen.getByText("5 of 5")).toBeDefined();
  });

  it("the drawing has one more line for each rarity, and one not earned is only an outline", () => {
    renderScreen();
    const [common, rare, , , epic] = readItems();
    const readLines = (item?: Element) =>
      item?.querySelectorAll("[data-badge] path").length;
    const isFilled = (item?: Element) =>
      item?.querySelector("[data-badge] .fill-product") !== null;

    expect([common, rare, epic].map(readLines)).toEqual([1, 2, 3]);
    expect([common, rare, epic].map(isFilled)).toEqual([true, false, false]);
  });

  it("has no percentage and no number of people", () => {
    const { container } = renderScreen();

    expect(container.textContent).not.toMatch(/%|people|player|user/i);
  });
});

describe("spec 015, AC-5b: the way to the achievements", () => {
  function openAchievements(from = "Notes") {
    render(<LitDemo locale="en" effectsTexts={EFFECTS_TEXTS} />);
    fireEvent.click(screen.getByRole("tab", { name: from }));
    press(/^Level 4/);
    press("Achievements 1 of 5");
  }

  it("the row closes the profile and opens the whole screen, with the focus on its title and the same name chosen", () => {
    openAchievements();

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(title(TITLE));
    expect(selectedTab()).toBe("Notes");
    expect(screen.queryByRole("heading", { name: "Notes" })).toBeNull();
    expect(button("Create").closest(".enter")).toBeNull();
  });

  it("Back opens the profile again on its row, over the screen of before, and closing it leaves the focus there", () => {
    openAchievements();

    press("Back to your profile");

    expect(document.activeElement).toBe(button("Achievements 1 of 5"));
    expect(screen.queryByRole("list", { name: TITLE })).toBeNull();
    fireEvent(
      screen.getByRole("dialog", { name: PROFILE }),
      new Event("close"),
    );
    expect(document.activeElement).toBe(title("Notes"));
    // From the level again, the profile starts at its title.
    press(/^Level 4/);
    expect(document.activeElement).toBe(title(PROFILE));
  });

  it.each(["Notes", "Today", "Assistant"])(
    "a press on %s in the navigation leaves them, the name already chosen too",
    (name) => {
      openAchievements();

      fireEvent.click(screen.getByRole("tab", { name }));

      expect(screen.queryByRole("list", { name: TITLE })).toBeNull();
      expect(selectedTab()).toBe(name);
      expect(title(name)).toBeDefined();
    },
  );

  it.each([
    {
      kind: "task",
      field: "What do you want to do?",
      save: "Add",
      on: "Today",
    },
    { kind: "note", field: "Write your idea", save: "Keep", on: "Notes" },
  ])("a new $kind made here is saved on $on", ({ kind, field, save, on }) => {
    openAchievements("Assistant");
    press("Create");
    fireEvent.click(screen.getByRole("menuitem", { name: `New ${kind}` }));
    fireEvent.change(screen.getByRole("textbox", { name: field }), {
      target: { value: "Draw a map" },
    });

    press(save);

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(selectedTab()).toBe(on);
    expect(document.activeElement).toBe(title(on));
    expect(screen.getAllByText("Draw a map").length).toBeGreaterThan(0);
  });

  it("one more earned makes the row say so", () => {
    render(<LitDemo locale="en" effectsTexts={EFFECTS_TEXTS} />);
    press(/^Level 4/);

    press("Today didn't work out: use a rest day");

    expect(button("Achievements 2 of 5")).toBeDefined();
  });
});
