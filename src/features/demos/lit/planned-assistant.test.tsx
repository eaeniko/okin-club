import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlannedAssistant } from "./planned-assistant";

describe("PlannedAssistant", () => {
  it.each([
    {
      locale: "en",
      title: "Assistant",
      planned: "Planned",
      sentence: "“Today I need to buy fruit and study English.”",
      reply:
        "I found two tasks: Buy fruit (Vigor) and Study English (Intelligence). Add them?",
      note: "A ready-made example, with no AI on this page. The idea: it only suggests, and nothing enters your list until you confirm.",
    },
    {
      locale: "pt",
      title: "Assistente",
      planned: "Planejado",
      sentence: "“Hoje eu preciso comprar fruta e estudar inglês.”",
      reply:
        "Entendi duas tarefas: Comprar fruta (Vigor) e Estudar inglês (Inteligência). Coloco na lista?",
      note: "Exemplo pronto, sem IA nesta página. A ideia: ela só sugere, e nada entra na lista sem você confirmar.",
    },
  ] as const)(
    "AC-8: in $locale it is planned, a fixed example, and says that there is no AI here",
    ({ locale, title, planned, sentence, reply, note }) => {
      const { container } = render(
        <PlannedAssistant locale={locale} isAdded={false} onAdd={vi.fn()} />,
      );

      expect(screen.getByRole("heading", { name: title })).toBeDefined();
      for (const text of [planned, sentence, reply, note])
        expect(container.textContent).toContain(text);
      expect(
        container.querySelector("input, textarea, [contenteditable]"),
      ).toBeNull();
      expect(screen.getAllByRole("button")).toHaveLength(1);
    },
  );

  it("AC-8: one button adds both, and gives itself to the reaction", () => {
    const onAdd = vi.fn();
    render(<PlannedAssistant locale="en" isAdded={false} onAdd={onAdd} />);
    const button = screen.getByRole("button", { name: "Add both" });

    fireEvent.click(button);

    expect(onAdd).toHaveBeenCalledExactlyOnceWith(
      ["Buy fruit", "Study English"],
      button,
    );
  });

  it("AC-8: once added it says so, stays there and does nothing", () => {
    const onAdd = vi.fn();
    render(<PlannedAssistant locale="en" isAdded onAdd={onAdd} />);
    const button = screen.getByRole("button", {
      name: "They are on your list",
    });

    fireEvent.click(button);

    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(onAdd).not.toHaveBeenCalled();
  });
});
