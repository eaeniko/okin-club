import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EffectsControl } from "@/components/ui/effects-control";
import TrackerDemo from "./tracker-demo";

const LONG_WAIT_MS = 30_000;
const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

function field() {
  return screen.getByRole<HTMLInputElement>("textbox");
}

function search(query: string) {
  fireEvent.change(field(), { target: { value: query } });
}

function wait(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

// Everything the field shows while the time passes.
function watchField(milliseconds: number) {
  const seen = new Set<string>();
  for (let elapsed = 0; elapsed < milliseconds; elapsed += 50) {
    wait(50);
    seen.add(field().value);
  }
  return [...seen];
}

function shelfTitles() {
  return screen
    .getAllByRole("listitem")
    .filter((item) => !item.querySelector("button"))
    .map((item) => item.textContent);
}

beforeEach(() => {
  vi.useFakeTimers();
  react.mockClear();
  // jsdom has no media queries.
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.effectsReady;
});

describe("TrackerDemo", () => {
  it("AC-10, AC-15: saving puts the title on the shelf, and saving again takes it back", () => {
    render(<TrackerDemo locale="en" />);
    search("dune");
    const before = shelfTitles();
    const button = screen.getByRole("button", { name: "Save Dune (Book)" });

    fireEvent.click(button);
    expect(shelfTitles()).toEqual(["Dune", ...before]);
    expect(button.textContent).toContain("Saved");
    expect(react).toHaveBeenLastCalledWith(button, {
      kind: "save",
      gain: "+1",
      message: "Dune (Book) is on your shelf. 6 titles in all.",
    });

    fireEvent.click(button);
    expect(shelfTitles()).toEqual(before);
    expect(react).toHaveBeenLastCalledWith(button, {
      kind: "undo",
      gain: "−1",
      message: "Dune (Book) left your shelf. 5 titles in all.",
    });
  });

  it("AC-10, AC-15: a missing title can be suggested once, with a thank-you", () => {
    render(<TrackerDemo locale="pt" />);
    search("Meu livro <b>");
    expect(
      screen.getByText("Nada por aqui com o nome “Meu livro <b>”."),
    ).toBeDefined();
    const button = screen.getByRole("button", {
      name: "Sugerir título Meu livro <b>",
    });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(screen.getByText(/^Valeu!/)).toBeDefined();
    expect(react).toHaveBeenCalledTimes(1);
    expect(react.mock.calls[0]?.[1]).toMatchObject({ kind: "save" });

    search("Outro livro");
    expect(screen.queryByText(/^Valeu!/)).toBeNull();
  });

  it("AC-10: only spaces ask for a title and suggest nothing", () => {
    render(<TrackerDemo locale="en" />);
    search("   ");

    expect(screen.queryByRole("button", { name: /Suggest/ })).toBeNull();
    expect(screen.getByText(/show up together/)).toBeDefined();
  });

  it("AC-12: in Anime the three examples type themselves, without taking the focus or being announced", () => {
    render(<TrackerDemo locale="en" />);

    const seen = watchField(LONG_WAIT_MS);

    expect(seen).toEqual(expect.arrayContaining(["D", "Dun", "Dune"]));
    expect(seen).toEqual(expect.arrayContaining(["Witcher", "Zelda"]));
    expect(document.activeElement).toBe(document.body);
    expect(document.querySelector("[aria-live]")?.textContent).toBe("");
  });

  it.each([
    ["a click", () => fireEvent.click(document.body)],
    ["a touch", () => fireEvent.pointerDown(document.body)],
    ["a key", () => fireEvent.keyDown(document.body, { key: "Tab" })],
    [
      "the focus on a button",
      () => {
        act(() => {
          screen.getByRole("button", { name: "Zelda" }).focus();
        });
      },
    ],
  ])("AC-12: %s stops the typing for good", (_, interact) => {
    render(<TrackerDemo locale="en" />);
    wait(3000);

    interact();

    expect(watchField(LONG_WAIT_MS)).toHaveLength(1);
  });

  it("AC-12: entering the field clears the example and leaves what the person writes", () => {
    render(<TrackerDemo locale="en" />);
    wait(3000);

    act(() => {
      field().focus();
    });
    expect(field().value).toBe("");
    search("zel");

    expect(watchField(LONG_WAIT_MS)).toEqual(["zel"]);
    expect(document.querySelector("[aria-live]")?.textContent).toBe(
      "2 titles found",
    );
  });

  it.each(["Simple", "Paused"])("AC-12: nothing types itself in %s", (mode) => {
    const { rerender } = render(<EffectsControl texts={EFFECTS_TEXTS} />);
    // Chosen before the demo opens: inside it, the choice itself would stop the typing.
    fireEvent.click(screen.getByRole("radio", { name: mode }));
    rerender(
      <>
        <EffectsControl texts={EFFECTS_TEXTS} />
        <TrackerDemo locale="en" />
      </>,
    );

    expect(watchField(LONG_WAIT_MS)).toEqual(["Witcher"]);
  });

  it("AC-12: closing the demo leaves no timer behind", () => {
    const { unmount } = render(<TrackerDemo locale="en" />);
    wait(3000);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
