import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SkillsDemo from "./skills-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

const REACT_COURSE = "React from scratch";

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
});
