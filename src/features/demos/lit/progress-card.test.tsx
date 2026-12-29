import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressCard } from "./progress-card";
import { START_PACE, takeRest } from "./lit-mode";
import { createTasks, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);

// Each number as a pair: its name and what a screen reader reads after it.
function readStats() {
  return screen
    .getAllByRole("term")
    .map((name) => [name.textContent, name.nextElementSibling?.textContent]);
}

describe("ProgressCard", () => {
  it("AC-5: level, XP, energy, streak, rests and mode, each with a name in text", () => {
    const { container } = render(
      <ProgressCard locale="en" state={{ tasks, pace: START_PACE }} />,
    );

    expect(container.textContent).toContain("Level 4");
    expect(container.textContent).toContain("60 / 100 XP");
    expect(readStats()).toEqual([
      ["Energy", "2 / 5"],
      ["Streak", "6 days"],
      ["Rest days kept", "1"],
      ["Mode", "Challenge"],
    ]);
  });

  it("AC-5, AC-18: the same names in Portuguese", () => {
    render(
      <ProgressCard
        locale="pt"
        state={{
          tasks: createTasks(LIT_TEXTS.pt.tasks, LIT_TEXTS.pt.subtasks),
          pace: takeRest(START_PACE),
        }}
      />,
    );

    expect(readStats()).toEqual([
      ["Energia", "2 / 5"],
      ["Sequência", "7 dias"],
      ["Folgas guardadas", "0"],
      ["Modo", "Desafio"],
    ]);
  });

  it("AC-5, AC-7: a finished task fills the energy and the XP", () => {
    const { container } = render(
      <ProgressCard
        locale="en"
        state={{ tasks: toggleTask(tasks, "train"), pace: START_PACE }}
      />,
    );

    expect(container.textContent).toContain("80 / 100 XP");
    expect(readStats()[0]).toEqual(["Energy", "3 / 5"]);
  });

  it("AC-10: in Relaxed there are no rests to count", () => {
    render(
      <ProgressCard
        locale="en"
        state={{ tasks, pace: { ...START_PACE, mode: "relaxed" } }}
      />,
    );

    expect(readStats().map(([name]) => name)).toEqual([
      "Energy",
      "Streak",
      "Mode",
    ]);
  });
});
