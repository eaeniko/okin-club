import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EFFECTS_MODES, type EffectsMode } from "@/lib/effects/effects-mode";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { START_PACE, takeRest } from "./lit-mode";
import type { LitState } from "./lit-progress";
import { createTasks, toggleSubtask, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { OkiCompanion } from "./oki-companion";

const START: LitState = {
  tasks: createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks),
  pace: START_PACE,
};
const ONE_DONE = { ...START, tasks: toggleTask(START.tasks, "bills") };

const cancel = vi.fn();
const animate = vi.spyOn(Element.prototype, "animate");

// The control of the page, which holds the mode, and the companion.
function Page({ state }: Readonly<{ state: LitState }>) {
  const [, changeMode] = useEffectsMode();
  return (
    <>
      {EFFECTS_MODES.map((mode) => (
        <input
          key={mode}
          type="radio"
          name="mode"
          aria-label={mode}
          className={`effects-${mode}`}
          onChange={() => {
            changeMode(mode);
          }}
        />
      ))}
      <OkiCompanion locale="en" state={state} />
    </>
  );
}

function choose(mode: EffectsMode) {
  fireEvent.click(screen.getByRole("radio", { name: mode }));
}

beforeEach(() => {
  vi.clearAllMocks();
  animate.mockReturnValue({ cancel } as unknown as Animation);
});

describe("spec 015, AC-23: the Oki beside the tasks", () => {
  it("says its line as plain text: the result of a task is already said by the reaction", () => {
    const { container, rerender } = render(<Page state={START} />);
    expect(
      screen.getByText("2 left. Which one is easiest? Start there."),
    ).toBeDefined();

    rerender(<Page state={ONE_DONE} />);

    expect(screen.getByText("Just one left. No rush.")).toBeDefined();
    expect(container.querySelector("[role], [aria-live]")).toBeNull();
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("jumps once for each task done, and not when it opens nor when a task is undone", () => {
    const { rerender } = render(<Page state={START} />);
    expect(animate).not.toHaveBeenCalled();

    rerender(<Page state={ONE_DONE} />);
    expect(animate).toHaveBeenCalledTimes(1);
    rerender(<Page state={{ ...ONE_DONE }} />);
    expect(animate).toHaveBeenCalledTimes(1);

    rerender(<Page state={START} />);
    expect(animate).toHaveBeenCalledTimes(1);
    rerender(<Page state={ONE_DONE} />);
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it("does not jump for a subtask nor for a rest", () => {
    const { rerender } = render(<Page state={START} />);

    const tasks = toggleSubtask(START.tasks, "train", "weights");
    rerender(<Page state={{ ...START, tasks }} />);
    rerender(<Page state={{ tasks, pace: takeRest(START_PACE) }} />);

    expect(animate).not.toHaveBeenCalled();
  });

  it.each(["simple", "paused"] as const)(
    "does not jump in %s, nor later, when Anime comes back",
    (mode) => {
      const { rerender } = render(<Page state={START} />);
      choose(mode);

      rerender(<Page state={ONE_DONE} />);
      choose("anime");

      expect(animate).not.toHaveBeenCalled();
    },
  );

  it("leaving Anime ends the jump", () => {
    const { rerender } = render(<Page state={START} />);
    rerender(<Page state={ONE_DONE} />);
    expect(cancel).not.toHaveBeenCalled();

    choose("paused");

    expect(cancel).toHaveBeenCalledTimes(1);
  });
});
