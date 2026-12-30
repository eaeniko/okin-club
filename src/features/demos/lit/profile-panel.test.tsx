import {
  fireEvent,
  render,
  screen,
  within,
  type ByRoleOptions,
} from "@testing-library/react";
import { Fragment, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import { chooseMode, START_PACE, takeRest, type Pace } from "./lit-mode";
import type { LitState } from "./lit-progress";
import { createTasks, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { ProfilePanel } from "./profile-panel";
import { startsWith } from "../../../../tests/starts-with";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
  ReactionLayer: Fragment,
}));

const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const DISABLED = "aria-disabled";
const TITLE = "Your profile";
const STREAK = "days in a row";
const ENERGY = "energy";
const SEVEN_DAYS = "7 days in a row";
const REST = "Not today: use a rest day";
const REST_USED = "Rest day used: 7 days in a row";
const RELAXED_LINE =
  "In Relaxed, a bad day changes nothing: no rest day needed.";

const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
const oneLeft = toggleTask(tasks, "train");
const noneLeft = toggleTask(oneLeft, "bills");
const noneDone = toggleTask(toggleTask(tasks, "read"), "run");
const RELAXED = chooseMode(START_PACE, "relaxed");
const FRIDAY_FREE: Pace = { ...START_PACE, freeDays: ["friday"] };

function Harness({
  start,
  locale,
}: Readonly<{ start: LitState; locale: Locale }>) {
  const [state, setState] = useState(start);
  return (
    <ProfilePanel
      locale={locale}
      state={state}
      onState={setState}
      effectsTexts={EFFECTS_TEXTS}
      onClose={() => undefined}
      onAchievements={() => undefined}
      isFromAchievements={false}
    />
  );
}

function renderProfile(start: Partial<LitState> = {}, locale: Locale = "en") {
  return render(
    <Harness start={{ tasks, pace: START_PACE, ...start }} locale={locale} />,
  );
}

const panel = () => screen.getByRole("dialog");
const button = (name: ByRoleOptions["name"]) =>
  screen.getByRole("button", { name });
const press = (name: ByRoleOptions["name"]) => {
  fireEvent.click(button(name));
};
const readTitle = () => panel().querySelector("h3")?.textContent;

// Each number as a pair: its name, and what a screen reader reads after it.
function readStats() {
  return within(panel())
    .getAllByRole("term")
    .filter((name) => name.querySelector("svg") === null)
    .map((name) => [name.textContent, name.nextElementSibling?.textContent]);
}

function readWeek(name = "Your week") {
  return within(screen.getByRole("list", { name }))
    .getAllByRole("listitem")
    .map((day) => day.querySelector(".sr-only")?.textContent);
}

const today = () => readWeek()[4];

beforeEach(() => {
  react.mockClear();
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
});

describe("spec 015, AC-4: the profile", () => {
  it.each([
    { left: "two", state: { tasks }, line: "2 more tasks and you reach 5" },
    {
      left: "one",
      state: { tasks: oneLeft },
      line: "1 more task and you reach 5",
    },
    {
      left: "a whole level",
      state: { tasks: noneLeft },
      line: "5 more tasks and you reach 6",
    },
  ])("says how far the next level is, with $left left", ({ state, line }) => {
    renderProfile(state);

    expect(screen.getByText(line)).toBeDefined();
  });

  it.each([
    { state: { tasks }, line: "Mais 2 tarefas e você chega ao 5" },
    { state: { tasks: oneLeft }, line: "Mais 1 tarefa e você chega ao 5" },
  ])("in Portuguese: $line", ({ state, line }) => {
    renderProfile(state, "pt");

    expect(screen.getByRole("dialog", { name: "Seu perfil" })).toBeDefined();
    expect(screen.getByText(line)).toBeDefined();
  });

  it("has the level with the Oki, one bar, the streak, the energy and the rest days kept", () => {
    renderProfile();
    const level = screen.getByRole("heading", { name: /^Level 4/ });
    const card = level.closest("section");

    expect(card?.textContent).toContain("60 of 100 XP");
    expect(card?.querySelector("[data-app=lit]")).not.toBeNull();
    const bars = card?.querySelectorAll("rect[height='1']") ?? [];
    expect(Array.from(bars, (bar) => bar.getAttribute("width"))).toEqual([
      "60",
    ]);
    expect(readStats()).toEqual([
      [STREAK, "6"],
      [ENERGY, "2/5"],
      ["rest day kept", "1"],
    ]);
  });

  it.each([
    ["Intelligence", "2", "60"],
    ["Vigor", "2", "40"],
    ["Strength", "1", "40"],
    ["Focus", "1", "20"],
  ])("%s has its icon, its name, level %s and its bar", (name, level, xp) => {
    renderProfile();
    const row = screen.getByText(name).closest("dt")?.parentElement;

    expect(row?.querySelector("dt svg")).not.toBeNull();
    expect(row?.querySelector("dd")?.textContent).toBe(
      `Level ${level} ${xp} XP`,
    );
    expect(row?.querySelector("rect")?.getAttribute("width")).toBe(xp);
  });

  it("in Relaxed has no rest days and no button to use one", () => {
    renderProfile({ pace: RELAXED });

    expect(readStats().map(([name]) => name)).toEqual([STREAK, ENERGY]);
    expect(screen.queryByRole("button", { name: REST })).toBeNull();
    expect(screen.getByText(RELAXED_LINE)).toBeDefined();
  });
});

describe("the week of the profile", () => {
  it("spec 004, AC-9: seven days, one past rest day and today open", () => {
    renderProfile();

    expect(readWeek()).toEqual([
      "Monday: done",
      "Tuesday: done",
      "Wednesday: rest day",
      "Thursday: done",
      "Friday, today: open",
      "Saturday: free",
      "Sunday: free",
    ]);
  });

  it.each([
    { locale: "en", title: "Your week", free: "free", said: "Saturday: free" },
    { locale: "pt", title: "Sua semana", free: "livre", said: "Sábado: livre" },
  ] as const)(
    "spec 015, AC-5a: $free is written inside the mark of the day, and said once",
    ({ locale, title, free, said }) => {
      renderProfile({}, locale);
      const week = within(screen.getByRole("list", { name: title }));

      const marks = week.getAllByText(free);
      expect(marks).toHaveLength(2);
      for (const mark of marks)
        expect(mark.closest("[aria-hidden=true]")).not.toBeNull();
      expect(week.getByText(said)).toBeDefined();
    },
  );

  it("spec 015, AC-5a: in Relaxed the weekend is only ahead", () => {
    renderProfile({ pace: RELAXED });

    expect(readWeek().slice(-2)).toEqual([
      "Saturday: still to come",
      "Sunday: still to come",
    ]);
  });

  it("spec 004, AC-9: the week is the same on any date", () => {
    vi.useFakeTimers();
    const drawn = ["2027-01-06T12:00:00Z", "2030-08-31T23:59:59Z"].map(
      (date) => {
        vi.setSystemTime(new Date(date));
        const { unmount } = renderProfile();
        const week = screen.getByRole("list", { name: "Your week" }).outerHTML;
        unmount();
        return week;
      },
    );

    expect(drawn[0]).toBe(drawn[1]);
  });
});

describe("a rest day", () => {
  it("spec 004, AC-10, AC-15: is used once, marks today, and the answer is given inside the panel", () => {
    renderProfile();
    const rest = button(REST);

    fireEvent.click(rest);

    expect(react).toHaveBeenCalledExactlyOnceWith(rest, {
      kind: "unlock",
      gain: SEVEN_DAYS,
      message:
        "Rest day used. Streak: 7 days. Rest days kept: 0. Achievement earned: 7 days in a row.",
    });
    expect(today()).toBe("Friday, today: rest day");
    expect(readStats()).toEqual([
      [STREAK, "7"],
      [ENERGY, "2/5"],
      ["rest days kept", "0"],
    ]);
    expect(button(REST_USED)).toBe(rest);
    expect(rest.getAttribute(DISABLED)).toBe("true");
    fireEvent.click(rest);
    expect(react).toHaveBeenCalledOnce();
  });

  it("spec 004, AC-10: with every task finished today counts, and there is none to use", () => {
    renderProfile({ tasks: noneLeft });

    expect(today()).toBe("Friday, today: done");
    expect(
      screen.getByText(
        "Today counts for your streak, and your rest day is still kept.",
      ),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: REST })).toBeNull();
  });

  it("spec 015, AC-5a: with today free there is none to use, and a line says why", () => {
    renderProfile({ tasks: noneDone, pace: FRIDAY_FREE });

    expect(today()).toBe("Friday, today: free");
    expect(screen.queryByRole("button", { name: REST })).toBeNull();
    expect(
      screen.getByText("Today is a free day: your streak is safe."),
    ).toBeDefined();
  });

  it("spec 015, AC-5a: one already used today stays used when Friday becomes free", () => {
    renderProfile({ pace: { ...takeRest(START_PACE), freeDays: ["friday"] } });

    expect(today()).toBe("Friday, today: rest day");
    expect(button(REST_USED).getAttribute(DISABLED)).toBe("true");
  });
});

describe("spec 015, AC-5: the rows of the profile", () => {
  const readRows = () =>
    ["Achievements", "Free days", "Mode", "Effects"].map(
      (name) => button(startsWith(`${name} `)).textContent,
    );

  it("say what is chosen", () => {
    renderProfile();

    expect(readRows()).toEqual([
      "Achievements 1 of 5",
      "Free days Sat and Sun",
      "Mode Challenge",
      "Effects Anime",
    ]);
  });

  it("say it in Portuguese too", () => {
    renderProfile({}, "pt");

    expect(button("Conquistas 1 de 5")).toBeDefined();
    expect(button("Dias livres Sáb e dom")).toBeDefined();
    expect(button("Modo Desafio")).toBeDefined();
  });

  it.each(["Free days", "Mode", "Effects"])(
    "%s opens in the same panel, with the focus on its title, and Back returns to its row",
    (name) => {
      renderProfile();
      expect(screen.queryByRole("button", { name: "Back" })).toBeNull();

      press(startsWith(`${name} `));

      expect(readTitle()).toBe(name);
      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      expect(panel().contains(document.activeElement)).toBe(true);
      press("Back");
      expect(readTitle()).toBe(TITLE);
      expect(document.activeElement).toBe(button(startsWith(`${name} `)));
    },
  );

  it("the mode goes down at once, and its row says it", () => {
    renderProfile();
    press(/^Mode /);

    press("Switch now Relaxed");

    expect(react).toHaveBeenCalledExactlyOnceWith(
      button("Your mode now Relaxed"),
      { kind: "next", gain: "Relaxed", message: "Your mode now: Relaxed." },
    );
    press("Back");
    expect(button("Mode Relaxed")).toBeDefined();
  });

  it("a mode of the effects is one press, and its row says it", () => {
    const { container } = renderProfile();
    // The control of the page, which every other one follows.
    const page = document.createElement("div");
    page.innerHTML = `<input type="radio" name="effects" class="effects-anime" checked /><input type="radio" name="effects" class="effects-paused" />`;
    container.before(page);
    press(/^Effects /);
    expect(button("Anime").getAttribute("aria-pressed")).toBe("true");

    press("Paused");

    expect(button("Effects Paused")).toBe(document.activeElement);
    expect(
      page.querySelector<HTMLInputElement>(".effects-paused"),
    ).toHaveProperty("checked", true);
    page.remove();
  });
});

describe("spec 015, AC-5a: the free days", () => {
  const openDays = () => {
    press(/^Free days /);
  };
  const readChosen = () =>
    within(screen.getByRole("group", { name: "Free days" }))
      .getAllByRole("button", { pressed: true })
      .map(({ textContent }) => textContent);

  it("are two at most: with both chosen the others are off, and one that leaves makes room", () => {
    renderProfile();
    openDays();
    expect(readChosen()).toEqual(["Saturday", "Sunday"]);
    expect(button("Friday").getAttribute(DISABLED)).toBe("true");
    fireEvent.click(button("Friday"));
    expect(readChosen()).toEqual(["Saturday", "Sunday"]);
    expect(react).not.toHaveBeenCalled();

    press("Saturday");
    expect(react).toHaveBeenLastCalledWith(button("Saturday"), {
      kind: "undo",
      message: "Saturday is not a free day any more.",
    });
    expect(button("Friday").getAttribute(DISABLED)).toBe("false");
    press("Monday");
    expect(react).toHaveBeenLastCalledWith(button("Monday"), {
      kind: "save",
      message: "Monday is a free day now.",
    });
    press("Back");
    expect(button("Free days Mon and Sun")).toBeDefined();
    expect(readWeek().slice(-2)).toEqual([
      "Saturday: still to come",
      "Sunday: free",
    ]);
  });

  it("can be none", () => {
    renderProfile();
    openDays();
    press("Saturday");
    press("Sunday");
    press("Back");

    expect(button("Free days None")).toBeDefined();
  });

  it("say the streak when it changes: with today free, one task is enough", () => {
    renderProfile({ pace: { ...START_PACE, freeDays: ["sunday"] } });
    openDays();

    press("Friday");

    expect(react).toHaveBeenLastCalledWith(button("Friday"), {
      kind: "unlock",
      gain: SEVEN_DAYS,
      message:
        "Friday is a free day now. Streak: 7 days. Achievement earned: 7 days in a row.",
    });
  });

  it.each([
    { pace: START_PACE, isSaid: false },
    { pace: RELAXED, isSaid: true },
  ])("say that they count only in Challenge: $isSaid", ({ pace, isSaid }) => {
    renderProfile({ pace });
    openDays();

    expect(
      screen.queryByText(/^In Relaxed, a bad day already changes nothing/) !==
        null,
    ).toBe(isSaid);
  });
});
