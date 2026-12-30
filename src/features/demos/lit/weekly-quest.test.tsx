import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createTasks, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { WeeklyQuest } from "./weekly-quest";

const tasks = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);

describe("WeeklyQuest", () => {
  it.each([
    {
      locale: "en",
      title: "Quest of the week",
      name: "Read 100 pages",
      pages: "60 of 100",
    },
    {
      locale: "pt",
      title: "Missão da semana",
      name: "Ler 100 páginas",
      pages: "60 de 100",
    },
  ] as const)(
    "AC-7: in $locale it says what it asks and how far it is",
    ({ locale, title, name, pages }) => {
      const { container } = render(
        <WeeklyQuest locale={locale} tasks={tasks} />,
      );

      expect(screen.getByRole("heading", { name: title })).toBeDefined();
      expect(container.textContent).toContain(name);
      expect(container.textContent).toContain(pages);
    },
  );

  it("AC-7: without the reading task, its ten pages go", () => {
    const { container } = render(
      <WeeklyQuest locale="en" tasks={toggleTask(tasks, "read")} />,
    );

    expect(container.textContent).toContain("50 of 100");
  });
});
