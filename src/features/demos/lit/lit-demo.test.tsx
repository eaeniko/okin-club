import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LitDemo from "./lit-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

const GYM = "Go to the gym";
const STUDY = "Study English";
const WATER = "Drink water";
const WATER_PT = "Beber água";
const LONGER_WATER = `${WATER} and walk`;

function field() {
  return screen.getByRole<HTMLInputElement>("textbox", {
    name: "What's on for today?",
  });
}

function write(text: string) {
  fireEvent.change(field(), { target: { value: text } });
}

function press(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function chosenAttribute(group = "Goes to") {
  const choices = within(screen.getByRole("group", { name: group }));
  return choices.getByRole("radio", { checked: true }).closest("label")
    ?.textContent;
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
    expect(chosenAttribute()).toBe("Intelligence");
    write(WATER);
    expect(chosenAttribute()).toBe("Vigor");
    write("   ");
    expect(screen.queryByRole("group", { name: "Goes to" })).toBeNull();
  });

  it.each(["Strength", "Intelligence", "Focus"])(
    "AC-10: one tap corrects the guess to %s, the task keeps it while its text changes, and the next one is guessed again",
    (corrected) => {
      render(<LitDemo locale="en" />);
      write(WATER);

      fireEvent.click(screen.getByRole("radio", { name: corrected }));
      expect(chosenAttribute()).toBe(corrected);
      write(LONGER_WATER);
      expect(chosenAttribute()).toBe(corrected);
      press("Add");

      expect(taskTexts()[0]).toBe(LONGER_WATER);
      expect(
        screen.getByRole("button", {
          name: `${corrected} change the attribute of Drink water and walk`,
        }),
      ).toBeDefined();
      expect(react).toHaveBeenCalledExactlyOnceWith(
        screen.getByRole("button", { name: "Add" }),
        {
          kind: "save",
          gain: corrected,
          message: `Task added to ${corrected}: Drink water and walk.`,
        },
      );
      write(WATER);
      expect(chosenAttribute()).toBe("Vigor");
    },
  );

  it("AC-10: another task in the field, an example or an emptied field, is guessed again", () => {
    render(<LitDemo locale="en" />);
    write(WATER);
    fireEvent.click(screen.getByRole("radio", { name: "Focus" }));

    press(STUDY);
    expect(chosenAttribute()).toBe("Intelligence");
    fireEvent.click(screen.getByRole("radio", { name: "Focus" }));
    write("");
    write("Run");
    expect(chosenAttribute()).toBe("Vigor");
  });

  it("AC-10, AC-17: the field is described by the attribute the task goes to", () => {
    render(<LitDemo locale="en" />);
    const readDescription = () =>
      (field().getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
        .join(" ");

    expect(readDescription()).toBe("LIT picks the attribute from your words.");
    write(WATER);
    expect(readDescription()).toBe("Goes to Vigor");
  });

  it("AC-10, AC-15: a written task comes first in the list, with its reaction, and the field empties", () => {
    render(<LitDemo locale="en" />);

    write(STUDY);
    press("Add");

    expect(taskTexts()).toEqual([
      STUDY,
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

  it("AC-9: a spell checker that works online never gets the text", () => {
    render(<LitDemo locale="en" />);

    expect(field().getAttribute("spellcheck")).toBe("false");
  });

  it("AC-10: an example fills the field", () => {
    render(<LitDemo locale="pt" />);

    press(WATER_PT);

    expect(
      screen.getByRole<HTMLInputElement>("textbox", {
        name: "O que tem para hoje?",
      }).value,
    ).toBe(WATER_PT);
    expect(chosenAttribute("Vai para")).toBe("Vigor");
  });

  it.each([
    {
      locale: "en",
      example: STUDY,
      said: "Study English: goes to Intelligence",
    },
    { locale: "pt", example: WATER_PT, said: "Beber água: vai para Vigor" },
  ] as const)(
    "AC-17: in $locale an example says where it goes, and typing or adding says nothing",
    ({ locale, example, said }) => {
      const { container } = render(<LitDemo locale={locale} />);
      const guess = container.querySelector("[aria-live=polite]");
      const input = screen.getByRole("textbox");
      const button = screen.getByRole("button", { name: example });
      expect(guess?.textContent).toBe("");

      button.focus();
      fireEvent.click(button);
      expect(guess?.textContent).toBe(said);
      expect(document.activeElement).toBe(button);

      fireEvent.change(input, { target: { value: `${example} a` } });
      expect(guess?.textContent).toBe("");
      fireEvent.click(button);
      fireEvent.submit(input);
      expect(guess?.textContent).toBe("");
    },
  );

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
    const row = box.closest("label > span");
    expect(row?.textContent).toBe(GYM);
    expect(attribute("Strength").getByText("40 XP")).toBeDefined();

    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(screen.getByText("80 / 100 XP")).toBeDefined();
    expect(attribute("Strength").getByText("60 XP")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(row, {
      kind: "complete",
      gain: "+20 XP",
      message:
        "Go to the gym: done, +20 XP in Strength. Level 4, 80 of 100 XP.",
    });

    fireEvent.click(box);
    expect(box.checked).toBe(false);
    expect(screen.getByText("60 / 100 XP")).toBeDefined();
    expect(attribute("Strength").getByText("40 XP")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(row, {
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
    expect(react).toHaveBeenLastCalledWith(box.closest("label > span"), {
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
