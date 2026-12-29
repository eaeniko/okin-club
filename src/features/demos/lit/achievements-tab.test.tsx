import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AchievementsTab } from "./achievements-tab";
import { START_PACE, takeRest } from "./lit-mode";
import type { LitState } from "./lit-progress";
import { addTask, createTasks, editTask, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { NO_DETAILS } from "./task-details";

const START: LitState = {
  tasks: createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks),
  pace: START_PACE,
};

function readItems() {
  return within(screen.getByRole("list", { name: "Achievements" }))
    .getAllByRole("listitem")
    .map((item) =>
      Array.from(item.querySelectorAll("p"), ({ textContent }) => textContent),
    );
}

describe("AchievementsTab", () => {
  it("AC-11: each one says in text if it is earned; the demo starts with the first rest", () => {
    render(<AchievementsTab locale="en" state={START} />);

    expect(readItems()).toEqual([
      ["First rest", "Earned"],
      [
        "7 days in a row",
        "Finish every task of today, or use a rest day",
        "Not yet",
      ],
      ["Your way", "Create a task", "Not yet"],
      ["I know myself", "Change an attribute", "Not yet"],
      ["Level 5", "Not yet"],
    ]);
  });

  it("AC-11: all of them, counted from the state", () => {
    const own = addTask(START.tasks, {
      ...NO_DETAILS,
      text: "Draw",
      attribute: null,
    });
    const changed = editTask(own, "run", {
      ...NO_DETAILS,
      text: "Run 3 km",
      attribute: "focus",
    });
    const tasks = toggleTask(toggleTask(changed, "train"), "bills");
    render(
      <AchievementsTab
        locale="en"
        state={{ tasks, pace: takeRest(START_PACE) }}
      />,
    );

    expect(readItems().map((texts) => texts.at(-1))).toEqual(
      Array.from({ length: 5 }, () => "Earned"),
    );
  });
});
