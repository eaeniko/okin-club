import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ForumDemo from "./forum-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

const THANKS = "You said thank you to @ana.";

function reply(author: string) {
  const card = screen.getByText(author).closest("li");
  if (!card) throw new Error(`No reply from ${author}`);
  return within(card);
}

beforeEach(() => {
  react.mockClear();
});

describe("ForumDemo", () => {
  it("AC-10, AC-15: a vote up, taken back, then a vote down", () => {
    render(<ForumDemo locale="en" />);
    const ana = reply("@ana");
    const up = ana.getByRole("button", { name: "Upvote @ana's reply" });
    const down = ana.getByRole("button", {
      name: "Downvote @ana's reply",
    });

    // The two arrows and the count between them: the reaction covers none of the three.
    const votes = up.parentElement;
    expect(votes?.textContent).toBe("14");
    expect(votes?.contains(down)).toBe(true);

    fireEvent.click(up);
    expect(ana.getByText("15")).toBeDefined();
    expect(up.getAttribute("aria-pressed")).toBe("true");
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "complete",
      gain: "+1",
      message: "You upvoted. @ana's reply has 15 votes.",
    });

    fireEvent.click(up);
    expect(ana.getByText("14")).toBeDefined();
    expect(up.getAttribute("aria-pressed")).toBe("false");
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "undo",
      gain: "−1",
      message: "Vote removed. @ana's reply has 14 votes.",
    });

    fireEvent.click(down);
    expect(ana.getByText("13")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "save",
      gain: "−1",
      message: "You downvoted. @ana's reply has 13 votes.",
    });
  });

  it("spec 011, AC-1: a vote against is something small, and only a vote taken back is an undo", () => {
    render(<ForumDemo locale="en" />);
    const ana = reply("@ana");
    const down = ana.getByRole("button", { name: "Downvote @ana's reply" });

    fireEvent.click(ana.getByRole("button", { name: "Upvote @ana's reply" }));
    fireEvent.click(down);
    fireEvent.click(down);

    expect(react.mock.calls.map(([, reaction]: unknown[]) => reaction)).toEqual(
      [
        expect.objectContaining({ kind: "complete", gain: "+1" }),
        expect.objectContaining({ kind: "save", gain: "−2" }),
        expect.objectContaining({ kind: "undo", gain: "+1" }),
      ],
    );
  });

  it("AC-10, AC-15: the opposite vote swaps it, and the gain says how much changed", () => {
    render(<ForumDemo locale="pt" />);
    const ana = reply("@ana");
    const up = ana.getByRole("button", { name: /a favor/ });
    const votes = up.parentElement;

    fireEvent.click(ana.getByRole("button", { name: /contra/ }));
    fireEvent.click(up);

    expect(ana.getByText("15")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "complete",
      gain: "+2",
      message: "Você votou a favor. A resposta de @ana tem 15 votos.",
    });
  });

  it("AC-10, AC-15: a helpful reply shows the thank-you, and unmarking it takes it away", () => {
    render(<ForumDemo locale="en" />);
    const ana = reply("@ana");
    const button = ana.getByRole("button", { name: /Mark as helpful/ });

    fireEvent.click(button);
    expect(ana.getByText(THANKS)).toBeDefined();
    expect(button.textContent).toContain("Helpful");
    expect(react).toHaveBeenLastCalledWith(button, {
      kind: "save",
      gain: "Thank you!",
      message: THANKS,
    });

    fireEvent.click(button);
    expect(ana.queryByText(THANKS)).toBeNull();
    expect(react).toHaveBeenLastCalledWith(button, {
      kind: "undo",
      gain: "Removed",
      message: "@ana's reply is no longer marked as helpful.",
    });
  });
});
