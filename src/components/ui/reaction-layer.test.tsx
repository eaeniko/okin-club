import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EFFECTS_MODES, type EffectsMode } from "@/lib/effects/effects-mode";
import type { ReactionKind } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import { EffectsControl } from "./effects-control";
import { ReactionLayer, useReaction } from "./reaction-layer";

const RESULT = "Task done: 20 XP";
const LONGEST_LIFE_MS = 1500;
const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const { play, stop, createEngine } = vi.hoisted(() => {
  const engine = { play: vi.fn(), stop: vi.fn() };
  return { ...engine, createEngine: vi.fn(() => engine) };
});

// jsdom has no canvas: the drawing itself is tested in the browser (tests/e2e/reactions.spec.ts).
vi.mock("@/lib/effects/reaction-engine", () => ({
  createReactionEngine: createEngine,
}));

function ActionButton({ kind }: Readonly<{ kind: ReactionKind }>) {
  const react = useReaction();
  return (
    <button
      type="button"
      onClick={({ currentTarget }) => {
        react(currentTarget, {
          kind,
          gain: "+20 XP",
          message: RESULT,
        });
      }}
    >
      Do it
    </button>
  );
}

function renderLayer(
  mode: EffectsMode,
  {
    locale = "en",
    kind = "complete",
  }: { locale?: Locale; kind?: ReactionKind } = {},
) {
  render(
    <>
      <EffectsControl texts={EFFECTS_TEXTS} />
      <ReactionLayer app="lit" locale={locale}>
        <ActionButton kind={kind} />
      </ReactionLayer>
    </>,
  );
  fireEvent.click(screen.getByRole("radio", { name: EFFECTS_TEXTS[mode] }));
}

function clickAction() {
  fireEvent.click(screen.getByRole("button", { name: "Do it" }));
}

beforeEach(() => {
  vi.useFakeTimers();
  document.documentElement.dataset.effectsReady = "";
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("ReactionLayer", () => {
  it.each(EFFECTS_MODES)(
    "AC-17: in %s, the screen reader hears the result",
    (mode) => {
      renderLayer(mode);
      expect(screen.getByRole("status").textContent).toBe("");

      clickAction();

      expect(screen.getByRole("status").textContent).toBe(RESULT);
    },
  );

  it("AC-17: the same result twice is said twice", () => {
    renderLayer("paused");
    clickAction();
    const firstMessage = screen.getByRole("status").firstElementChild;

    clickAction();

    expect(screen.getByRole("status").firstElementChild).not.toBe(firstMessage);
  });

  it.each(["simple", "paused"] as const)(
    "AC-15: in %s, the gain is a still element for a moment, and nothing is drawn",
    (mode) => {
      renderLayer(mode);

      clickAction();

      expect(screen.getByText("+20 XP")).toBeDefined();
      expect(play).not.toHaveBeenCalled();
      expect(document.querySelector("canvas")).toBeNull();
      act(() => {
        vi.advanceTimersByTime(LONGEST_LIFE_MS);
      });
      expect(screen.queryByText("+20 XP")).toBeNull();
    },
  );

  it("AC-15: in Anime the reaction is drawn, and the gain with it", () => {
    renderLayer("anime");

    clickAction();

    expect(play).toHaveBeenCalledWith(
      screen.getByRole("button", { name: "Do it" }),
      { kind: "complete", word: "POW!", gain: "+20 XP" },
    );
    expect(screen.queryByText("+20 XP")).toBeNull();
  });

  it("spec 011, AC-6: the drawing gets the two things of its app, asked for once", () => {
    const pictures: HTMLImageElement[] = [];
    vi.stubGlobal(
      "Image",
      class extends window.Image {
        constructor() {
          super();
          pictures.push(this);
        }
      },
    );
    renderLayer("anime");

    clickAction();
    clickAction();

    expect(createEngine).toHaveBeenCalledOnce();
    expect(createEngine).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), [
      expect.any(HTMLCanvasElement),
      expect.any(HTMLCanvasElement),
    ]);
    expect(pictures.map(({ src }) => new URL(src).pathname)).toEqual([
      "/drawings/lit-0.svg",
      "/drawings/lit-1.svg",
    ]);
  });

  it.each<{ kind: ReactionKind; en: string; pt: string }>([
    { kind: "complete", en: "POW!", pt: "PÁ!" },
    { kind: "unlock", en: "TA-DA!", pt: "TCHAN!" },
    { kind: "next", en: "WHOOSH!", pt: "VUSH!" },
    { kind: "undo", en: "POOF!", pt: "PUF!" },
  ])("AC-15: $kind says $en, or $pt in Portuguese", ({ kind, en, pt }) => {
    renderLayer("anime", { kind });
    clickAction();
    expect(play).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ kind, word: en }),
    );
    cleanup();

    renderLayer("anime", { kind, locale: "pt" });
    clickAction();
    expect(play).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ kind, word: pt }),
    );
  });

  it.each(["en", "pt"] as const)(
    "spec 011, AC-1: something small is drawn with its gain and no word, in %s",
    (locale) => {
      renderLayer("anime", { kind: "save", locale });

      clickAction();

      expect(play).toHaveBeenLastCalledWith(
        screen.getByRole("button", { name: "Do it" }),
        { kind: "save", word: null, gain: "+20 XP" },
      );
    },
  );

  it("spec 011, AC-8: in Simple, the gain of a short reaction still stays 0.8 s", () => {
    renderLayer("simple", { kind: "save" });

    clickAction();

    act(() => {
      vi.advanceTimersByTime(799);
    });
    expect(screen.getByText("+20 XP")).toBeDefined();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText("+20 XP")).toBeNull();
  });

  it("AC-18: the fourth reaction inside one second shows only the gain", () => {
    renderLayer("anime");

    for (let count = 0; count < 4; count += 1) clickAction();

    expect(play).toHaveBeenCalledTimes(3);
    expect(screen.getAllByText("+20 XP")).toHaveLength(1);
  });

  it("AC-17: choosing Paused stops the drawing", () => {
    renderLayer("anime");
    clickAction();

    fireEvent.click(screen.getByRole("radio", { name: "Paused" }));

    expect(stop).toHaveBeenCalled();
    expect(document.querySelector("canvas")).toBeNull();
  });

  it("spec 003, AC-1: the landing of a demo, which says nothing, keeps the last result", () => {
    function Landing() {
      const react = useReaction();
      return (
        <button
          type="button"
          onClick={({ currentTarget }) => {
            react(currentTarget, { kind: "land", message: "" });
          }}
        >
          Land
        </button>
      );
    }
    render(
      <ReactionLayer app="lit" locale="en">
        <ActionButton kind="complete" />
        <Landing />
      </ReactionLayer>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Do it" }));
    fireEvent.click(screen.getByRole("button", { name: "Land" }));

    expect(screen.getByRole("status").textContent).toBe(RESULT);
  });
});
