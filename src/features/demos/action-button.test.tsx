import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionButton } from "./action-button";

const SLIDES_IN = "label-enter";
const ignore = () => undefined;

function getLabel(text: string) {
  return screen.getByText(text, { selector: "button > span" });
}

describe("ActionButton", () => {
  it("AC-21: the first label is just there", () => {
    render(<ActionButton label="Save" subject="Dune" onAct={ignore} />);

    expect(getLabel("Save").classList.contains(SLIDES_IN)).toBe(false);
  });

  it("AC-21: a new label slides in, in the same button, with one name", () => {
    const view = render(
      <ActionButton label="Save" subject="Dune" onAct={ignore} />,
    );
    const button = screen.getByRole("button", { name: "Save Dune" });
    const firstLabel = getLabel("Save");

    view.rerender(
      <ActionButton label="Saved" subject="Dune" isOver onAct={ignore} />,
    );

    expect(screen.getByRole("button", { name: "Saved Dune" })).toBe(button);
    expect(button.textContent).toBe("Saved Dune");
    expect(getLabel("Saved")).not.toBe(firstLabel);
    expect(getLabel("Saved").classList.contains(SLIDES_IN)).toBe(true);
  });

  it("AC-21: each change slides in, also back to an earlier label", () => {
    const view = render(
      <ActionButton label="Follow" subject="Ana" onAct={ignore} />,
    );
    view.rerender(
      <ActionButton label="Following" subject="Ana" onAct={ignore} />,
    );
    const secondLabel = getLabel("Following");

    view.rerender(<ActionButton label="Follow" subject="Ana" onAct={ignore} />);

    expect(getLabel("Follow")).not.toBe(secondLabel);
    expect(getLabel("Follow").classList.contains(SLIDES_IN)).toBe(true);
  });

  it("AC-21: the same label for another subject is not a new element", () => {
    const view = render(
      <ActionButton label="Do it now" subject="Databases" onAct={ignore} />,
    );
    const label = getLabel("Do it now");

    view.rerender(
      <ActionButton label="Do it now" subject="Drawing" onAct={ignore} />,
    );

    expect(getLabel("Do it now")).toBe(label);
    expect(label.classList.contains(SLIDES_IN)).toBe(false);
    expect(
      screen.getByRole("button", { name: "Do it now Drawing" }),
    ).toBeDefined();
  });

  it("the only one of its kind needs no subject", () => {
    render(<ActionButton label="Add both" onAct={ignore} />);

    expect(screen.getByRole("button").textContent).toBe("Add both");
  });

  it("acts on a click, and not when it is over", () => {
    const onAct = vi.fn();
    const view = render(
      <ActionButton label="Save" subject="Zelda" onAct={onAct} />,
    );
    const button = screen.getByRole("button");

    fireEvent.click(button);
    view.rerender(
      <ActionButton label="Saved" subject="Zelda" isOver onAct={onAct} />,
    );
    fireEvent.click(button);

    expect(onAct).toHaveBeenCalledExactlyOnceWith(button);
  });
});
