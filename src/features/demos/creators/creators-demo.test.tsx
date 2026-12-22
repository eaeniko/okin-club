import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CreatorsDemo from "./creators-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

function video(title: string) {
  const card = screen.getByRole("heading", { name: title }).closest("li");
  if (!card) throw new Error(`No ${title}`);
  return within(card);
}

beforeEach(() => {
  react.mockClear();
});

describe("CreatorsDemo", () => {
  it("AC-10, AC-15: a video goes to the next stage, and its button keeps the focus", () => {
    render(<CreatorsDemo locale="en" />);
    const card = video("How I edit in one hour");
    expect(card.getByText("Idea · 1/4")).toBeDefined();
    const button = card.getByRole("button", {
      name: "Next stage How I edit in one hour",
    });

    button.focus();
    fireEvent.click(button);

    expect(card.getByText("Recording · 2/4")).toBeDefined();
    expect(document.activeElement).toBe(button);
    expect(screen.getByText("150 / 200 XP")).toBeDefined();
    expect(react).toHaveBeenCalledExactlyOnceWith(button, {
      kind: "next",
      gain: "Recording",
      message: "How I edit in one hour: now in Recording, stage 2 of 4.",
    });
  });

  it("AC-10, AC-15: publishing gives 50 XP, once", () => {
    render(<CreatorsDemo locale="pt" />);
    const card = video("Tour pela minha mesa");
    const button = card.getByRole("button", { name: /Próxima etapa/ });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(card.getByText("Publicado · 4/4")).toBeDefined();
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByText("Nível de criador 4")).toBeDefined();
    expect(screen.getByText("0 / 200 XP")).toBeDefined();
    expect(react).toHaveBeenCalledExactlyOnceWith(button, {
      kind: "unlock",
      gain: "+50 XP",
      message:
        "Tour pela minha mesa: publicado, +50 XP. Nível de criador 4, 0 de 200 XP.",
    });
  });
});
