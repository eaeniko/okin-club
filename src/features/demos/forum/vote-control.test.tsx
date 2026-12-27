import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VoteControl } from "./vote-control";

const REASON = "You have no points left to vote down.";
const DISABLED = "aria-disabled";

function renderControl(
  options: Partial<Parameters<typeof VoteControl>[0]> = {},
) {
  const onVote = vi.fn();
  const onBlocked = vi.fn();
  render(
    <>
      <p id="points">{REASON}</p>
      <VoteControl
        locale="en"
        title="A title"
        score={12}
        ownVote={null}
        isDownBlocked={false}
        pointsId="points"
        onVote={onVote}
        onBlocked={onBlocked}
        {...options}
      />
    </>,
  );
  const up = screen.getByRole("button", { name: "Vote up (A title)" });
  const down = screen.getByRole("button", { name: "Vote down (A title)" });
  return { onVote, onBlocked, up, down };
}

describe("VoteControl", () => {
  it("AC-5: up, the score with its name, and down, and the vote comes with the element around the three", () => {
    const { onVote, up, down } = renderControl({ ownVote: "up" });
    const votes = up.parentElement;

    expect(votes?.textContent).toBe("12 votes");
    expect([...(votes?.children ?? [])].indexOf(up)).toBe(0);
    expect(votes?.lastElementChild).toBe(down);
    expect(up.getAttribute("aria-pressed")).toBe("true");
    expect(down.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(down);
    expect(onVote).toHaveBeenLastCalledWith("down", votes);
    fireEvent.click(up);
    expect(onVote).toHaveBeenLastCalledWith("up", votes);
  });

  it("AC-5b: with no points, the down button stays, does nothing and says why", () => {
    const { onVote, onBlocked, up, down } = renderControl({
      isDownBlocked: true,
    });

    fireEvent.click(down);

    expect(onVote).not.toHaveBeenCalled();
    expect(onBlocked).toHaveBeenCalledOnce();
    expect(down.getAttribute(DISABLED)).toBe("true");
    expect(down.hasAttribute("disabled")).toBe(false);
    const reasonId = down.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(reasonId)?.textContent).toBe(REASON);
    expect(up.hasAttribute(DISABLED)).toBe(false);
  });

  it("AC-5b: with points, the down button has nothing to explain", () => {
    const { down } = renderControl();

    expect(down.hasAttribute(DISABLED)).toBe(false);
    expect(down.hasAttribute("aria-describedby")).toBe(false);
  });
});
