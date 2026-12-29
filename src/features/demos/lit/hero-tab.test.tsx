import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroTab } from "./hero-tab";
import { chooseMode, START_PACE, takeRest, type Pace } from "./lit-mode";
import { createTasks, toggleTask, type LitTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
const oneLeft = toggleTask(tasks, "train");
const noneLeft = toggleTask(oneLeft, "bills");
const RESTED = takeRest(START_PACE);
const REST = "Today didn't work out: use a rest day";
const REST_LINE = "Today is a rest day. I'm resting too.";
const RELAXED_LINE =
  "In Relaxed, a bad day changes nothing: no rest day needed.";

const onAct = vi.fn();

function renderHero(
  state: Readonly<{ tasks?: readonly LitTask[]; pace?: Pace }> = {},
) {
  return render(
    <HeroTab
      locale="en"
      state={{ tasks, pace: START_PACE, ...state }}
      onAct={onAct}
    />,
  );
}

function attribute(name: string) {
  const row = screen.getByText(name, { selector: "dt" }).parentElement;
  if (!row) throw new Error(`No ${name}`);
  return within(row);
}

function readWeek() {
  const week = screen.getByRole("list", { name: "Your week" });
  return within(week)
    .getAllByRole("listitem")
    .map((day) => day.querySelector(".sr-only")?.textContent);
}

beforeEach(() => {
  onAct.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("HeroTab", () => {
  it("AC-9: the four attributes, counted from the tasks", () => {
    renderHero({ tasks: oneLeft });

    expect(attribute("Strength").getByText("60 XP")).toBeDefined();
    expect(attribute("Intelligence").getByText("60 XP")).toBeDefined();
    expect(attribute("Vigor").getByText("40 XP")).toBeDefined();
    expect(attribute("Focus").getByText("20 XP")).toBeDefined();
  });

  it.each([
    {
      when: "several are left",
      state: {},
      line: "2 left. Which one is easiest? Start there.",
    },
    {
      when: "one is left",
      state: { tasks: oneLeft },
      line: "Just one left. No rush.",
    },
    { when: "none is left", state: { tasks: noneLeft }, line: "All done!" },
    {
      when: "today is a rest",
      state: { tasks: noneLeft, pace: RESTED },
      line: REST_LINE,
    },
  ])("AC-9: what the Oki says when $when", ({ state, line }) => {
    renderHero(state);

    expect(screen.getByText(line)).toBeDefined();
  });

  it("AC-9: the week has seven days, one past rest day and today open", () => {
    renderHero();

    expect(readWeek()).toEqual([
      "Monday: done",
      "Tuesday: done",
      "Wednesday: rest day",
      "Thursday: done",
      "Friday, today: open",
      "Saturday: free",
      "Sunday: free",
    ]);
    expect(
      screen.getByText(
        "On Wednesday you used a rest day and the streak went on.",
      ),
    ).toBeDefined();
  });

  it.each([
    { locale: "en", title: "Your week", free: "free", said: "Saturday: free" },
    { locale: "pt", title: "Sua semana", free: "livre", said: "Sábado: livre" },
  ] as const)(
    "spec 015, AC-5a: $free is written inside the mark of the day, and said once",
    ({ locale, title, free, said }) => {
      render(
        <HeroTab
          locale={locale}
          state={{ tasks, pace: START_PACE }}
          onAct={onAct}
        />,
      );
      const week = within(screen.getByRole("list", { name: title }));

      const marks = week.getAllByText(free);
      expect(marks).toHaveLength(2);
      for (const mark of marks)
        expect(mark.closest("[aria-hidden=true]")).not.toBeNull();
      expect(week.getByText(said)).toBeDefined();
    },
  );

  it("spec 015, AC-5a: in Relaxed the weekend is only ahead", () => {
    renderHero({ pace: chooseMode(START_PACE, "relaxed") });

    expect(readWeek().slice(-2)).toEqual([
      "Saturday: still to come",
      "Sunday: still to come",
    ]);
  });

  it("AC-9: the week is the same on any date", () => {
    vi.useFakeTimers();
    const drawn = ["2027-01-06T12:00:00Z", "2030-08-31T23:59:59Z"].map(
      (date) => {
        vi.setSystemTime(new Date(date));
        const { container, unmount } = renderHero();
        const html = container.innerHTML;
        unmount();
        return html;
      },
    );

    expect(drawn[0]).toBe(drawn[1]);
  });

  it("AC-10, AC-15: the rest button marks today as a rest, once", () => {
    const { rerender } = renderHero();
    const button = screen.getByRole("button", { name: REST });

    fireEvent.click(button);
    expect(onAct).toHaveBeenCalledExactlyOnceWith(
      button,
      { tasks, pace: RESTED },
      {
        kind: "save",
        gain: "7 days",
        message: "Rest day used. Streak: 7 days. Rest days kept: 0.",
      },
    );

    rerender(
      <HeroTab locale="en" state={{ tasks, pace: RESTED }} onAct={onAct} />,
    );
    expect(readWeek()).toContain("Friday, today: rest day");
    const used = screen.getByRole("button", {
      name: "Rest day used: 7 days in a row",
    });
    expect(used.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(used);
    expect(onAct).toHaveBeenCalledOnce();
  });

  it("AC-10: with every task finished today counts, and there is no rest to use", () => {
    renderHero({ tasks: noneLeft });

    expect(readWeek()).toContain("Friday, today: done");
    expect(
      screen.getByText(
        "Today counts for your streak, and your rest day is still kept.",
      ),
    ).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("AC-10: in Relaxed one line takes the place of the rest button", () => {
    renderHero({ pace: chooseMode(START_PACE, "relaxed") });

    expect(screen.getByText(RELAXED_LINE)).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("AC-9: the minigame that spends the energy is said to be planned", () => {
    renderHero();

    expect(
      screen.getByText(
        "Tasks fill your energy. The minigame that spends it is planned.",
      ),
    ).toBeDefined();
  });
});
