import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTasks } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { TaskList } from "./task-list";

const GROUP = "Not this one? Pick the right one:";
const GYM = "Strength change the attribute of Go to the gym";
const STRENGTH = "Strength";
const RUN = "Vigor change the attribute of Run 3 km";

const onToggle = vi.fn();
const onSetAttribute = vi.fn();

function renderList() {
  const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
  render(
    <TaskList
      locale="en"
      tasks={tasks}
      query=""
      onClearQuery={vi.fn()}
      onToggle={onToggle}
      onToggleSubtask={vi.fn()}
      onSetAttribute={onSetAttribute}
    />,
  );
  return tasks;
}

const chip = (name = GYM) => screen.getByRole("button", { name });
const expanded = (name?: string) => chip(name).getAttribute("aria-expanded");
const group = () => screen.queryByRole("group", { name: GROUP });
function option(name: string) {
  return within(screen.getByRole("group", { name: GROUP })).getByRole(
    "button",
    { name },
  );
}

beforeEach(() => {
  onToggle.mockClear();
  onSetAttribute.mockClear();
});

describe("AttributePicker", () => {
  it("AC-6: the button opens a group with the four attributes, the current one marked, and closes it", () => {
    renderList();
    expect(expanded()).toBe("false");
    expect(group()).toBeNull();

    fireEvent.click(chip());
    expect(expanded()).toBe("true");
    const options = within(
      screen.getByRole("group", { name: GROUP }),
    ).getAllByRole("button");
    expect(
      options.map((button) => [
        button.textContent,
        button.getAttribute("aria-pressed"),
      ]),
    ).toEqual([
      [STRENGTH, "true"],
      ["Intelligence", "false"],
      ["Vigor", "false"],
      ["Focus", "false"],
    ]);
    expect(onSetAttribute).not.toHaveBeenCalled();

    fireEvent.click(chip());
    expect(group()).toBeNull();
  });

  it("AC-6: choosing sets it, closes the group and gives the focus back to the button", () => {
    const tasks = renderList();
    fireEvent.click(chip());

    fireEvent.click(option("Vigor"));

    expect(onSetAttribute).toHaveBeenCalledExactlyOnceWith(
      tasks[3],
      "vigor",
      chip(),
    );
    expect(group()).toBeNull();
    expect(document.activeElement).toBe(chip());
  });

  it("AC-6: the attribute it already has only closes the group", () => {
    renderList();
    fireEvent.click(chip());

    fireEvent.click(option(STRENGTH));

    expect(onSetAttribute).not.toHaveBeenCalled();
    expect(group()).toBeNull();
    expect(document.activeElement).toBe(chip());
  });

  it.each(["the button", "an attribute"])(
    "AC-6: Esc on %s closes the group unchanged, and not the demo",
    (place) => {
      renderList();
      fireEvent.click(chip());
      const target = place === "the button" ? chip() : option("Focus");

      // False when the key was used here: the browser then leaves the dialog open.
      expect(fireEvent.keyDown(target, { key: "Escape" })).toBe(false);

      expect(group()).toBeNull();
      expect(onSetAttribute).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(chip());
    },
  );

  it("AC-6: Esc with the focus away from the group closes it too, and not the demo", () => {
    renderList();
    fireEvent.click(chip());

    expect(fireEvent.keyDown(document.body, { key: "Escape" })).toBe(false);

    expect(group()).toBeNull();
    expect(document.activeElement).toBe(chip());
  });

  it("AC-6: a double click on the button leaves the group open", () => {
    renderList();

    fireEvent.click(chip(), { detail: 1 });
    fireEvent.click(chip(), { detail: 2 });

    expect(expanded()).toBe("true");
  });

  it("AC-6: with the group closed, Esc is the demo's", () => {
    renderList();

    expect(fireEvent.keyDown(chip(), { key: "Escape" })).toBe(true);
  });

  it("AC-6: only one row is open at a time", () => {
    renderList();
    fireEvent.click(chip());

    fireEvent.click(chip(RUN));

    expect(expanded()).toBe("false");
    expect(expanded(RUN)).toBe("true");
    expect(screen.getAllByRole("group", { name: GROUP })).toHaveLength(1);
  });

  it.each(["Focus", "Vigor"])(
    "AC-6: the rest of a double click on %s does not reach the row that takes its place",
    (attribute) => {
      renderList();
      fireEvent.click(chip(RUN));
      fireEvent.click(option(attribute), { detail: 1 });
      const below = screen.getByRole("checkbox", {
        name: "Pay the electricity bill",
      });

      fireEvent.click(below, { detail: 2 });
      expect(onToggle).not.toHaveBeenCalled();
      fireEvent.click(below, { detail: 1 });
      expect(onToggle).toHaveBeenCalledOnce();
    },
  );
});
