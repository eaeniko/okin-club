import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CreateMenu } from "./create-menu";

const EXPANDED = "aria-expanded";
const NEW_TASK = "New task";
const NEW_NOTE = "New note";
const NEW_FOLDER = "New folder";
const ITEMS = [
  { id: "task", name: NEW_TASK, icon: <svg /> },
  { id: "note", name: NEW_NOTE, icon: <svg /> },
  { id: "folder", name: NEW_FOLDER, icon: <svg /> },
];

const onChoose = vi.fn();
const onOther = vi.fn();

function getButton() {
  return screen.getByRole("button", { name: /^Create/ });
}

function openMenu() {
  render(
    <>
      <CreateMenu
        label="Create"
        closeText="Close"
        items={ITEMS}
        onChoose={onChoose}
      />
      <button type="button" onClick={onOther}>
        Other
      </button>
    </>,
  );
  fireEvent.click(getButton());
}

const getItem = (name: string) => screen.getByRole("menuitem", { name });

function expectClosed() {
  expect(screen.queryByRole("menu")).toBeNull();
  expect(getButton().getAttribute(EXPANDED)).toBe("false");
  expect(document.activeElement).toBe(getButton());
}

beforeEach(() => {
  onChoose.mockReset();
  onOther.mockReset();
});

describe("CreateMenu", () => {
  it("AC-10: the button opens a named menu, with the focus in its first item", () => {
    render(
      <CreateMenu
        label="Create"
        closeText="Close"
        items={ITEMS}
        onChoose={onChoose}
      />,
    );
    const button = getButton();
    expect(button.textContent).toBe("Create");
    expect(button.getAttribute("aria-haspopup")).toBe("menu");
    expect(button.getAttribute(EXPANDED)).toBe("false");

    fireEvent.click(button);

    expect(button.getAttribute(EXPANDED)).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(
      screen.getByRole("menu", { name: "Create" }).id,
    );
    expect(
      screen.getAllByRole("menuitem").map(({ textContent }) => textContent),
    ).toEqual([NEW_TASK, NEW_NOTE, NEW_FOLDER]);
    expect(document.activeElement).toBe(getItem(NEW_TASK));
  });

  it.each([
    { key: "ArrowDown", from: NEW_TASK, to: NEW_NOTE },
    { key: "ArrowDown", from: NEW_FOLDER, to: NEW_TASK },
    { key: "ArrowUp", from: NEW_NOTE, to: NEW_TASK },
    { key: "ArrowUp", from: NEW_TASK, to: NEW_FOLDER },
    { key: "Home", from: NEW_FOLDER, to: NEW_TASK },
    { key: "End", from: NEW_TASK, to: NEW_FOLDER },
  ])("AC-10: $key goes from $from to $to", ({ key, from, to }) => {
    openMenu();
    getItem(from).focus();

    const isLeftToBrowser = fireEvent.keyDown(getItem(from), { key });

    expect(document.activeElement).toBe(getItem(to));
    expect(isLeftToBrowser).toBe(false);
  });

  it("AC-10: a choice closes the menu, says which one, and leaves the focus on the button", () => {
    openMenu();
    let focusedThen: Element | null = null;
    onChoose.mockImplementation(() => {
      focusedThen = document.activeElement;
    });

    fireEvent.click(getItem(NEW_NOTE));

    expect(onChoose).toHaveBeenCalledExactlyOnceWith("note");
    // A panel that opens now gives the focus back to it.
    expect(focusedThen).toBe(getButton());
    expectClosed();
  });

  it("AC-10: Esc closes only the menu: the browser does not get the key", () => {
    openMenu();

    const isLeftToBrowser = fireEvent.keyDown(getItem(NEW_TASK), {
      key: "Escape",
    });

    expect(isLeftToBrowser).toBe(false);
    expectClosed();
  });

  it("Tab closes the menu and goes on from the button", () => {
    openMenu();

    const isLeftToBrowser = fireEvent.keyDown(getItem(NEW_TASK), {
      key: "Tab",
    });

    expect(isLeftToBrowser).toBe(true);
    expectClosed();
  });

  it("AC-10: a press outside only closes the menu", () => {
    openMenu();
    const other = screen.getByRole("button", { name: "Other" });

    const press = createEvent.click(other);
    fireEvent(other, press);

    expect(press.defaultPrevented).toBe(true);
    expect(onOther).not.toHaveBeenCalled();
    expectClosed();

    fireEvent.click(other);
    expect(onOther).toHaveBeenCalledOnce();
  });

  it("the button closes the menu it opened", () => {
    openMenu();

    fireEvent.click(getButton());

    expectClosed();
  });
});
