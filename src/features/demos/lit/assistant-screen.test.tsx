import { fireEvent, render, screen } from "@testing-library/react";
import { Fragment } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import LitDemo from "./lit-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
  ReactionLayer: Fragment,
}));

const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const TITLE = "Assistant";
const ADDED = "They are on your list";

const goTo = (name: string) => {
  fireEvent.click(screen.getByRole("tab", { name }));
};
const button = (name: string | RegExp) => screen.getByRole("button", { name });

function renderAssistant(locale: Locale = "en", title = TITLE) {
  const view = render(<LitDemo locale={locale} effectsTexts={EFFECTS_TEXTS} />);
  goTo(title);
  return view;
}

const taskTexts = () =>
  screen
    .getAllByRole("checkbox")
    .filter((box) => !box.closest("li li"))
    .map((box) => box.getAttribute("aria-label"));

beforeEach(() => {
  react.mockClear();
});

describe("spec 015, AC-20: the planned assistant", () => {
  it.each([
    {
      locale: "en",
      title: TITLE,
      planned: "Planned",
      talk: [
        "You: “Today I need to buy fruit and study English.”",
        "Oki: I found two tasks: Buy fruit (Vigor) and Study English (Intelligence). Add them?",
      ],
      add: "Add both",
      note: "A ready-made example, with no AI on this page. The idea: it only suggests, and nothing enters your list until you confirm.",
    },
    {
      locale: "pt",
      title: "Assistente",
      planned: "Planejado",
      talk: [
        "Você: “Hoje eu preciso comprar fruta e estudar inglês.”",
        "Oki: Entendi duas tarefas: Comprar fruta (Vigor) e Estudar inglês (Inteligência). Coloco na lista?",
      ],
      add: "Adicionar as duas",
      note: "Exemplo pronto, sem IA nesta página. A ideia: ela só sugere, e nada entra na lista sem você confirmar.",
    },
  ] as const)(
    "in $locale it is a talk, marked as planned beside its title, with no field, and says that there is no AI here",
    ({ locale, title, planned, talk, add, note }) => {
      const { container } = renderAssistant(locale, title);

      const heading = screen.getByRole("heading", { level: 3, name: title });
      expect(heading.nextElementSibling?.textContent).toBe(planned);
      const lines = screen
        .getAllByRole("listitem")
        .map(({ textContent }) => textContent);
      expect(lines).toHaveLength(2);
      for (const [index, line] of talk.entries())
        expect(lines[index]).toContain(line);
      expect(screen.getByText(note)).toBeDefined();
      expect(button(add)).toBeDefined();
      expect(
        container.querySelector("input, textarea, [contenteditable]"),
      ).toBeNull();
    },
  );

  it("is no longer in Today", () => {
    render(<LitDemo locale="en" effectsTexts={EFFECTS_TEXTS} />);

    expect(screen.queryByRole("button", { name: "Add both" })).toBeNull();
    expect(screen.queryByRole("heading", { name: TITLE })).toBeNull();
  });

  it("Add both puts the two in the list once, answers on the button, and stays used after another screen", () => {
    renderAssistant();
    const add = button("Add both");

    fireEvent.click(add);
    fireEvent.click(add);

    expect(screen.getByRole("tab", { selected: true }).textContent).toBe(TITLE);
    expect(react).toHaveBeenCalledExactlyOnceWith(add, {
      kind: "save",
      gain: "+2",
      message:
        "Two tasks added: Buy fruit (Vigor) and Study English (Intelligence).",
    });
    goTo("Today");
    expect(taskTexts().slice(0, 3)).toEqual([
      "Buy fruit",
      "Study English",
      "Pay the electricity bill",
    ]);
    expect(taskTexts()).toHaveLength(6);
    const fruit = screen.getByRole("checkbox", { name: "Buy fruit" });
    expect(fruit.closest("li")?.textContent).toContain("Vigor");
    goTo(TITLE);
    expect(button(ADDED).getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(button(ADDED));
    expect(react).toHaveBeenCalledOnce();
  });

  it("does not depend on the notes: without the one it reads, nothing changes here", () => {
    const { container } = renderAssistant();
    const readScreen = () =>
      container.querySelector("[role=tabpanel]")?.textContent;
    const before = readScreen();

    goTo("Notes");
    fireEvent.click(button(/^Archive Today I need/));
    goTo(TITLE);

    expect(readScreen()).toBe(before);
    fireEvent.click(button("Add both"));
    goTo("Today");
    expect(taskTexts()).toHaveLength(6);
  });
});
