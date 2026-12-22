import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SkillsDemo from "./skills-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

const REACT_COURSE = "React from scratch";
const SUGGESTED = "Do it now Everyday English";

function course(name: string) {
  const card = screen.getByText(name, { selector: "h4" }).closest("li");
  if (!card) throw new Error(`${name} is not in a list`);
  return within(card);
}

beforeEach(() => {
  react.mockClear();
});

describe("SkillsDemo", () => {
  it("AC-10, AC-15: continuing a lesson moves the course and reacts from its button", () => {
    render(<SkillsDemo locale="en" />);
    const button = screen.getByRole("button", {
      name: `Continue ${REACT_COURSE}`,
    });
    expect(course(REACT_COURSE).getByText("63%")).toBeDefined();

    fireEvent.click(button);

    expect(course(REACT_COURSE).getByText("65%")).toBeDefined();
    expect(course(REACT_COURSE).getByText("26 of 40 lessons")).toBeDefined();
    expect(react).toHaveBeenCalledExactlyOnceWith(button, {
      kind: "complete",
      gain: "+1 lesson",
      message: `${REACT_COURSE}: 26 of 40 lessons.`,
    });
  });

  it("AC-10, AC-15: finishing a course unlocks an achievement, and its button does nothing more", () => {
    render(<SkillsDemo locale="pt" />);
    const button = screen.getByRole("button", {
      name: "Continuar Inglês do dia a dia",
    });
    expect(screen.getAllByText("Desbloqueada")).toHaveLength(1);

    button.focus();
    fireEvent.click(button);
    fireEvent.click(button);

    expect(course("Inglês do dia a dia").getByText("100%")).toBeDefined();
    expect(screen.getAllByText("Desbloqueada")).toHaveLength(2);
    expect(react).toHaveBeenCalledExactlyOnceWith(button, {
      kind: "unlock",
      gain: "Dois na estante",
      message:
        "Inglês do dia a dia: 20 de 20 aulas. Curso concluído! Conquista desbloqueada: Dois na estante.",
    });
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(document.activeElement).toBe(button);
  });

  it("AC-10: a double click is two lessons", () => {
    render(<SkillsDemo locale="en" />);
    const button = screen.getByRole("button", { name: "Start Photography" });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(course("Photography").getByText("2 of 12 lessons")).toBeDefined();
  });

  it("spec 003, AC-14, AC-15: the two cards on top move their course and stay in place", () => {
    render(<SkillsDemo locale="en" />);
    fireEvent.click(
      screen.getByRole("button", { name: `Watch lesson 26 ${REACT_COURSE}` }),
    );
    expect(course(REACT_COURSE).getByText("26 of 40 lessons")).toBeDefined();

    const suggestion = screen.getByRole("button", {
      name: SUGGESTED,
    });
    suggestion.focus();
    fireEvent.click(suggestion);

    expect(document.activeElement).toBe(suggestion);
    expect(suggestion.textContent).toBe("Do it now Databases");
    expect(
      screen.getByRole("button", { name: `Watch lesson 27 ${REACT_COURSE}` }),
    ).toBeDefined();
  });

  it("AC-14: a course continued on the shelf goes to the top", () => {
    render(<SkillsDemo locale="en" />);
    fireEvent.click(
      screen.getByRole("button", { name: "Continue Drawing basics" }),
    );
    expect(
      screen.getByRole("button", { name: "Watch lesson 8 Drawing basics" }),
    ).toBeDefined();
  });

  it("spec 003, AC-16: reaching the goal of the week has its own reaction, once", () => {
    render(<SkillsDemo locale="en" />);
    const button = screen.getByRole("button", {
      name: `Continue ${REACT_COURSE}`,
    });
    for (let lesson = 0; lesson < 4; lesson += 1) fireEvent.click(button);

    const gains = react.mock.calls.map(
      ([, reaction]: { kind: string; gain: string }[]) => reaction,
    );
    expect(gains.map((reaction) => reaction?.kind)).toEqual([
      "complete",
      "complete",
      "unlock",
      "complete",
    ]);
    expect(gains[2]?.gain).toBe("Goal of the week reached!");
  });

  it("spec 003, AC-16: the goal has its reaction even when the same lesson unlocks an achievement", () => {
    render(<SkillsDemo locale="en" />);
    const button = screen.getByRole("button", {
      name: `Continue ${REACT_COURSE}`,
    });
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: SUGGESTED }));

    expect(react).toHaveBeenLastCalledWith(expect.anything(), {
      kind: "unlock",
      gain: "Goal of the week reached!",
      message:
        "Everyday English: 20 of 20 lessons. Course finished! Achievement unlocked: Two on the shelf. Goal of the week reached!",
    });
  });

  it("spec 003, AC-15: a double click on the suggestion does not move the course that comes after it", () => {
    render(<SkillsDemo locale="en" />);
    const button = screen.getByRole("button", {
      name: SUGGESTED,
    });

    fireEvent.click(button, { detail: 1 });
    fireEvent.click(button, { detail: 2 });
    expect(course("Databases").getByText("9 of 24 lessons")).toBeDefined();
    expect(react).toHaveBeenCalledOnce();

    fireEvent.click(button, { detail: 1 });
    expect(course("Databases").getByText("10 of 24 lessons")).toBeDefined();
  });

  it("spec 003, AC-17: the platform filters the shelf, and the tree grows with the lessons", () => {
    render(<SkillsDemo locale="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Platform B" }));
    expect(
      screen
        .getAllByRole("heading", { level: 4 })
        .map((name) => name.textContent),
    ).toEqual(["Everyday English", "Photography"]);

    fireEvent.click(screen.getByRole("button", { name: "Skill tree" }));
    expect(course("Photography").getByText("Not started")).toBeDefined();
    fireEvent.click(
      screen.getByRole("button", { name: "Practice Photography" }),
    );
    expect(course("Photography").getByText("Level 1")).toBeDefined();
  });
});
