import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroTab } from "./hero-tab";
import { START_PACE } from "./lit-mode";
import { createTasks, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

const tasks = createTasks(LIT_TEXTS.en.tasks);

function attribute(name: string) {
  const row = screen.getByText(name, { selector: "dt" }).parentElement;
  if (!row) throw new Error(`No ${name}`);
  return within(row);
}

describe("HeroTab", () => {
  it("AC-9: the four attributes, counted from the tasks", () => {
    render(
      <HeroTab
        locale="en"
        state={{ tasks: toggleTask(tasks, "train"), pace: START_PACE }}
      />,
    );

    expect(attribute("Strength").getByText("60 XP")).toBeDefined();
    expect(attribute("Intelligence").getByText("60 XP")).toBeDefined();
    expect(attribute("Vigor").getByText("40 XP")).toBeDefined();
    expect(attribute("Focus").getByText("20 XP")).toBeDefined();
  });
});
