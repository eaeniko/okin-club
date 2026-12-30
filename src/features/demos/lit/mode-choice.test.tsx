import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chooseMode, START_PACE, type Pace } from "./lit-mode";
import { createTasks } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { ModeChoice } from "./mode-choice";

const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
const RELAXED = chooseMode(START_PACE, "relaxed");
const MARKED = chooseMode(RELAXED, "challenge");
const BAD_DAY = "What if today goes wrong?";
const NOTHING_CHANGES =
  "Nothing changes. Tomorrow you go on from where you stopped.";
const RESTS_COVER =
  "A rest day you kept covers it. Without one, you lose 20 life.";

const onAct = vi.fn();

function renderMode(pace: Pace = START_PACE) {
  render(<ModeChoice locale="en" state={{ tasks, pace }} onAct={onAct} />);
}

function card(name: string) {
  const item = screen.getByRole("heading", { name }).closest("li");
  if (!item) throw new Error(`No ${name}`);
  return within(item);
}

function readButtons() {
  return ["Relaxed", "Challenge"].map((name) => {
    const button = card(name).getByRole("button");
    return [button.textContent, button.getAttribute("aria-disabled")];
  });
}

beforeEach(() => {
  onAct.mockClear();
});

describe("ModeChoice", () => {
  it("AC-12: two cards, each with what it asks", () => {
    renderMode();

    expect(
      screen.getByRole("heading", {
        name: "How much does the game ask of you?",
      }),
    ).toBeDefined();
    expect(card("Relaxed").getByText(/^Nothing is ever lost/)).toBeDefined();
    expect(card("Challenge").getByText(/^You keep rest days/)).toBeDefined();
  });

  it("AC-12: the bad day is added to both cards, and taken away again", () => {
    renderMode();
    const button = screen.getByRole("button", { name: BAD_DAY });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(screen.queryByText(NOTHING_CHANGES)).toBeNull();

    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(card("Relaxed").getByText(NOTHING_CHANGES)).toBeDefined();
    expect(card("Challenge").getByText(RESTS_COVER)).toBeDefined();

    fireEvent.click(button);
    expect(screen.queryByText(RESTS_COVER)).toBeNull();
  });

  it.each([
    {
      when: "in Challenge",
      pace: START_PACE,
      buttons: [
        ["Switch now Relaxed", "false"],
        ["Your mode now Challenge", "true"],
      ],
    },
    {
      when: "in Relaxed",
      pace: RELAXED,
      buttons: [
        ["Your mode now Relaxed", "true"],
        ["Switch next season Challenge", "false"],
      ],
    },
    {
      when: "with Challenge marked",
      pace: MARKED,
      buttons: [
        ["Your mode now Relaxed", "true"],
        ["Marked for next season: undo Challenge", "false"],
      ],
    },
  ])("AC-13: what the two buttons say $when", ({ pace, buttons }) => {
    renderMode(pace);

    expect(readButtons()).toEqual(buttons);
  });

  it.each([
    {
      action: "going down applies at once",
      from: START_PACE,
      mode: "Relaxed",
      to: RELAXED,
      reaction: {
        kind: "next",
        gain: "Relaxed",
        message: "Your mode now: Relaxed.",
      },
    },
    {
      action: "going up is marked",
      from: RELAXED,
      mode: "Challenge",
      to: MARKED,
      reaction: {
        kind: "save",
        gain: "Next season",
        message:
          "Challenge is marked for the next season. Until then: Relaxed.",
      },
    },
    {
      action: "a second press unmarks it",
      from: MARKED,
      mode: "Challenge",
      to: RELAXED,
      reaction: {
        kind: "undo",
        message: "Challenge is not marked any more. You stay in Relaxed.",
      },
    },
  ])("AC-13, AC-15: $action", ({ from, mode, to, reaction }) => {
    renderMode(from);
    const button = card(mode).getByRole("button");

    fireEvent.click(button);

    expect(onAct).toHaveBeenCalledExactlyOnceWith(
      button,
      { tasks, pace: to },
      reaction,
    );
  });

  it("AC-13: the rest of a double click does not unmark what the first one marked", () => {
    renderMode(RELAXED);
    const button = card("Challenge").getByRole("button");

    fireEvent.click(button, { detail: 1 });
    fireEvent.click(button, { detail: 2 });

    expect(onAct).toHaveBeenCalledOnce();
  });
});
