import { fireEvent, render, screen } from "@testing-library/react";
import { Fragment } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import LitDemo from "./lit-demo";

vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => vi.fn(),
  ReactionLayer: Fragment,
}));

const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const PANELS = [
  { locale: "en", panel: "task", limit: 60, text: "Up to 60 characters" },
  { locale: "pt", panel: "task", limit: 60, text: "Até 60 caracteres" },
  { locale: "en", panel: "note", limit: 280, text: "Up to 280 characters" },
  { locale: "pt", panel: "note", limit: 280, text: "Até 280 caracteres" },
  { locale: "en", panel: "folder", limit: 24, text: "Up to 24 characters" },
  { locale: "pt", panel: "folder", limit: 24, text: "Até 24 caracteres" },
] as const;
type Panel = (typeof PANELS)[number]["panel"];

const press = (name: RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
};

function openPanel(locale: Locale, panel: Panel) {
  render(<LitDemo locale={locale} effectsTexts={EFFECTS_TEXTS} />);
  if (panel === "folder") {
    fireEvent.click(screen.getByRole("tab", { name: /^(?:Notes|Anotações)$/ }));
    press(/^(?:New folder|Nova pasta)$/);
  } else {
    press(/^(?:Create|Criar)$/);
    const name = panel === "task" ? /task|tarefa/ : /note|anotação/;
    fireEvent.click(screen.getByRole("menuitem", { name }));
  }
}

const field = () =>
  screen.getByRole("dialog").querySelector<HTMLElement>("[data-words]") ??
  document.body;
const write = (value: string) => {
  fireEvent.change(field(), { target: { value } });
};
const readDescription = () =>
  (field().getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");

beforeEach(() => {
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

describe("spec 015: the limit of the field of a panel", () => {
  it.each(PANELS)(
    "in $locale, for a $panel, is said when what is written gets to it, and not before",
    ({ locale, panel, limit, text }) => {
      openPanel(locale, panel);
      write("a".repeat(limit - 1));
      expect(screen.queryByText(text)).toBeNull();
      expect(field().hasAttribute("aria-describedby")).toBe(false);

      write("a".repeat(limit));

      expect(readDescription()).toBe(text);
      const shown = screen.getByText(text);
      expect(shown.closest("[aria-live=polite]")).not.toBeNull();
      // Another letter in the place of one is not news: the same element, so nothing is said again.
      write("b".repeat(limit));
      expect(screen.getByText(text)).toBe(shown);

      write("a");
      expect(screen.queryByText(text)).toBeNull();
    },
  );

  it("does not take the place of the reason why nothing was saved", () => {
    openPanel("en", "folder");
    write(" ".repeat(24));

    press(/^Create folder$/);

    expect(readDescription()).toBe(
      "Give the folder a name first. Up to 24 characters",
    );
  });
});
