import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LitDemo from "./lit-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

const GYM = "Go to the gym";

function field() {
  return screen.getByRole<HTMLInputElement>("textbox", {
    name: "What is on your day?",
  });
}

function write(text: string) {
  fireEvent.change(field(), { target: { value: text } });
}

function press(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function taskTexts() {
  return screen
    .getAllByRole("checkbox")
    .map((box) => box.closest("label")?.textContent.trim());
}

function attribute(name: string) {
  const [cell] = screen.getAllByText(name, { selector: "dt" });
  if (!cell?.parentElement) throw new Error(`No ${name}`);
  return within(cell.parentElement);
}

beforeEach(() => {
  react.mockClear();
});

describe("LitDemo", () => {
  it("AC-10, AC-11: the guess follows the text while it is written", () => {
    render(<LitDemo locale="en" />);

    write("Study");
    expect(screen.getByText(/^Goes to/).textContent).toBe(
      "Goes to Intelligence",
    );
    write("Drink water");
    expect(screen.getByText(/^Goes to/).textContent).toBe("Goes to Vigor");
    write("   ");
    expect(screen.queryByText(/^Goes to/)).toBeNull();
  });

  it("AC-10, AC-15: a written task comes first in the list, with its reaction, and the field empties", () => {
    render(<LitDemo locale="en" />);

    write("Study English");
    press("Add");

    expect(taskTexts()).toEqual([
      "Study English",
      "Read ten pages",
      "Run 3 km",
      "Pay the electricity bill",
      GYM,
    ]);
    expect(field().value).toBe("");
    expect(react).toHaveBeenCalledExactlyOnceWith(
      screen.getByRole("button", { name: "Add" }),
      {
        kind: "save",
        gain: "Intelligence",
        message: "Task added to Intelligence: Study English.",
      },
    );
  });

  it("AC-10: an example fills the field", () => {
    render(<LitDemo locale="pt" />);

    press("Beber água");

    expect(
      screen.getByRole<HTMLInputElement>("textbox", {
        name: "O que tem para hoje?",
      }).value,
    ).toBe("Beber água");
    expect(screen.getByText(/^Vai para/).textContent).toBe("Vai para Vigor");
  });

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

  it("AC-10, AC-15: completing gives 20 XP, and completing again gives them back", () => {
    render(<LitDemo locale="en" />);
    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: GYM });
    expect(attribute("Strength").getByText("40 XP")).toBeDefined();

    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(screen.getByText("80 / 100 XP")).toBeDefined();
    expect(attribute("Strength").getByText("60 XP")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(box, {
      kind: "complete",
      gain: "+20 XP",
      message:
        "Go to the gym: done, +20 XP in Strength. Level 4, 80 of 100 XP.",
    });

    fireEvent.click(box);
    expect(box.checked).toBe(false);
    expect(screen.getByText("60 / 100 XP")).toBeDefined();
    expect(attribute("Strength").getByText("40 XP")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(box, {
      kind: "undo",
      gain: "−20 XP",
      message:
        "Go to the gym: open again, −20 XP in Strength. Level 4, 60 of 100 XP.",
    });
  });

  it("AC-10, AC-15: the XP that completes a level unlocks it", () => {
    render(<LitDemo locale="en" />);
    fireEvent.click(screen.getByRole("checkbox", { name: GYM }));
    const box = screen.getByRole("checkbox", {
      name: "Pay the electricity bill",
    });

    fireEvent.click(box);

    expect(screen.getByText("Level 5")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(box, {
      kind: "unlock",
      gain: "Level 5",
      message:
        "Pay the electricity bill: done, +20 XP in Focus. You reached level 5!",
    });
  });

  it("AC-10, AC-15: one tap changes the attribute, and the XP of a completed task goes along", () => {
    render(<LitDemo locale="en" />);
    const chip = screen.getByRole("button", {
      name: "Intelligence change the attribute of Read ten pages",
    });
    expect(attribute("Vigor").getByText("40 XP")).toBeDefined();

    fireEvent.click(chip);

    expect(chip.textContent).toContain("Vigor");
    expect(attribute("Intelligence").getByText("40 XP")).toBeDefined();
    expect(attribute("Vigor").getByText("60 XP")).toBeDefined();
    expect(screen.getByText("60 / 100 XP")).toBeDefined();
    expect(react).toHaveBeenCalledExactlyOnceWith(chip, {
      kind: "next",
      gain: "Vigor",
      message: "Read ten pages: now in Vigor.",
    });
  });
});
