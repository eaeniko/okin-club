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

function selectedText() {
  const { value, selectionStart, selectionEnd } = field();
  return value.slice(selectionStart ?? 0, selectionEnd ?? 0);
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

function announcement() {
  return document.querySelector("[aria-live]")?.textContent;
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

  it("AC-9: a spell checker that works online never gets the text", () => {
    render(<TrackerDemo locale="en" />);

    expect(field().getAttribute("spellcheck")).toBe("false");
  });

  it("AC-10: only spaces ask for a title and suggest nothing", () => {
    render(<TrackerDemo locale="en" />);
    search("   ");

    expect(screen.queryByRole("button", { name: /Suggest/ })).toBeNull();
    expect(screen.getByText(/show up together/)).toBeDefined();
  });

  it("AC-10, AC-15: one title on the shelf is counted in the singular", () => {
    render(<TrackerDemo locale="en" />);
    const inTheShelf = ["Witcher", "Spirited", "Stardew", "Hobbit"];
    for (const query of inTheShelf) {
      search(query);
      fireEvent.click(screen.getByRole("button", { name: /^Saved/ }));
    }

    expect(shelfTitles()).toEqual(["Arcane"]);
    expect(react.mock.lastCall?.[1]).toMatchObject({
      message: "The Hobbit (Book) left your shelf. 1 title in all.",
    });
  });

  it.each([
    {
      locale: "en",
      first: "Dune",
      results: ["2 titles found for “Dune”", "2 titles found for “Zelda”"],
      one: "1 title found for “Arcane”",
    },
    {
      locale: "pt",
      first: "Duna",
      results: [
        "2 títulos encontrados para “Duna”",
        "2 títulos encontrados para “Zelda”",
      ],
      one: "1 título encontrado para “Arcane”",
    },
  ] as const)(
    "AC-17: in $locale two searches with the same count are two different messages",
    ({ locale, first, results, one }) => {
      render(<TrackerDemo locale={locale} />);

      const heard = [first, "Zelda"].map((example) => {
        fireEvent.click(screen.getByRole("button", { name: example }));
        wait(1000);
        return announcement();
      });
      expect(heard).toEqual(results);

      search(" Arcane ");
      wait(1000);
      expect(announcement()).toBe(one);
    },
  );

  it("AC-12: in Anime the three examples type themselves once and rest on the last, without taking the focus or being announced", () => {
    render(<TrackerDemo locale="en" />);

    const seen = watchField(LONG_WAIT_MS);

    expect(seen).toEqual(expect.arrayContaining(["D", "Dun", "Dune"]));
    expect(seen).toEqual(expect.arrayContaining(["Witcher", "Zelda"]));
    expect(document.activeElement).toBe(document.body);
    expect(announcement()).toBe("");
    expect(watchField(LONG_WAIT_MS)).toEqual(["Zelda"]);
    expect(screen.queryByText("example")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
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

  it("AC-12, AC-21: entering the field completes and selects the example, keeps its results and leaves what the person writes", () => {
    render(<TrackerDemo locale="en" />);
    // Long enough for the first letters of the first example only.
    wait(1800);
    expect("Dune".startsWith(field().value)).toBe(true);
    expect(field().value).not.toBe("Dune");

    act(() => {
      field().focus();
    });
    expect(field().value).toBe("Dune");
    expect(selectedText()).toBe("Dune");
    expect(
      screen.getByRole("button", { name: "Save Dune (Book)" }),
    ).toBeDefined();
    search("zel");

    expect(watchField(LONG_WAIT_MS)).toEqual(["zel"]);
    expect(announcement()).toBe("2 titles found for “zel”");
  });

  it("AC-12: a click selects the example once, and the next one leaves the cursor where it falls", () => {
    render(<TrackerDemo locale="en" />);
    // A browser places the cursor on the press or, in Safari, after the click: only a refused press stops both.
    const placeCursor = () => {
      const isAccepted = fireEvent.mouseDown(field());
      if (isAccepted) field().setSelectionRange(2, 2);
    };

    placeCursor();
    expect(selectedText()).toBe("Witcher");
    placeCursor();
    expect(selectedText()).toBe("");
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

describe("TrackerDemo, the other screens", () => {
  function open(screenName: string) {
    fireEvent.click(screen.getByRole("button", { name: screenName }));
  }

  function press(name: string) {
    const button = screen.getByRole("button", { name });
    fireEvent.click(button);
    return button;
  }

  it("spec 003, AC-18: the diary reads the book to its end, and its button does nothing more", () => {
    render(<TrackerDemo locale="en" />);
    open("Diary");
    const button = press("+25 pages Dune");
    expect(screen.getByText("Page 337 of 412")).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(button, {
      kind: "next",
      gain: "+25",
      message: "Dune: Page 337 of 412.",
    });

    for (let chapter = 0; chapter < 5; chapter += 1) fireEvent.click(button);
    expect(react).toHaveBeenCalledTimes(4);
    expect(react).toHaveBeenLastCalledWith(button, {
      kind: "unlock",
      gain: "Book finished!",
      message: "Dune: Page 412 of 412. Book finished!",
    });
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("AC-18: the stars are a choice of one", () => {
    render(<TrackerDemo locale="pt" />);
    open("Diário");
    press("2 estrelas");
    const pressed = screen
      .getAllByRole("button", { pressed: true })
      .map((button) => button.getAttribute("aria-label") ?? button.textContent);
    expect(pressed).toEqual(["Diário", "2 estrelas"]);
  });

  it("spec 003, AC-19: the last episode finishes the season, and the year counts it", () => {
    render(<TrackerDemo locale="en" />);
    open("Episodes");
    const button = press("+1 episode Arcane");
    expect(react).toHaveBeenLastCalledWith(button, {
      kind: "unlock",
      gain: "Season finished!",
      message: "Arcane: 9 of 9 episodes. Season finished!",
    });

    open("Your year");
    expect(screen.getByText("213")).toBeDefined();
  });

  it("AC-19: the Top 4 mixes kinds", () => {
    render(<TrackerDemo locale="en" />);
    open("Profile");
    const kinds = ["Film", "Game", "Book", "Series"];
    const top = screen.getAllByRole("listitem").map((item) => item.textContent);
    expect(top).toHaveLength(kinds.length);
    kinds.forEach((kind, index) => {
      expect(top[index]).toContain(kind);
    });
  });

  it("AC-19: what was written in the search is still there after another screen", () => {
    render(<TrackerDemo locale="en" />);
    search("Zelda");
    open("Diary");
    open("Search");
    expect(field().value).toBe("Zelda");
  });
});
