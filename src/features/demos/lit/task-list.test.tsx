import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import {
  createTasks,
  editTask,
  type LitTask,
  type TaskEntry,
} from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { TaskList } from "./task-list";

const BILL: TaskEntry = {
  text: "Pay the electricity bill",
  attribute: null,
  when: "tomorrow",
  reminder: "19:00",
  repeat: "monthly",
  subtasks: [{ id: "code", text: "Find the code", isDone: false }],
};

const onToggle = vi.fn();
const onEdit = vi.fn<(task: LitTask) => void>();

function renderList(entry: TaskEntry, locale: Locale = "en") {
  const texts = LIT_TEXTS[locale];
  const tasks = editTask(
    createTasks(texts.tasks, texts.subtasks),
    "bills",
    entry,
  );
  return render(
    <TaskList
      locale={locale}
      tasks={tasks}
      query=""
      onClearQuery={vi.fn()}
      onToggle={onToggle}
      onToggleSubtask={vi.fn()}
      onEdit={onEdit}
    />,
  );
}

function getRow(name: string) {
  const row = screen.getByText(name).closest("li");
  if (!row) throw new Error("No row");
  return row;
}

const readTitles = () =>
  screen
    .getAllByRole("heading", { level: 4 })
    .map((title) => title.textContent);

describe("TaskList", () => {
  it.each([
    { locale: "en", titles: ["To do", "Tomorrow", "Done"] },
    { locale: "pt", titles: ["Para fazer", "Amanhã", "Feitas"] },
  ] as const)(
    "spec 015, AC-8: in $locale a task of tomorrow has a group of its own, between the other two",
    ({ locale, titles }) => {
      renderList(BILL, locale);

      expect(readTitles()).toEqual(titles);
    },
  );

  it("spec 015, decision 6: a task of tomorrow has no box, nor its subtasks, and no XP to earn", () => {
    renderList(BILL);
    const row = getRow(BILL.text);

    expect(within(row).queryByRole("checkbox")).toBeNull();
    expect(row.textContent).not.toContain("XP");
    expect(row.textContent).toContain("Subtasks: 0 of 1");
    fireEvent.click(screen.getByText(BILL.text));
    expect(onToggle).not.toHaveBeenCalled();
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("spec 015, AC-13: the box alone finishes a task and its words alone open it, and the attribute is not a button", () => {
    onToggle.mockClear();
    onEdit.mockClear();
    renderList({ ...BILL, when: "today" });
    const row = within(getRow(BILL.text));

    expect(
      row.getAllByRole("button").map(({ textContent }) => textContent),
    ).toEqual([
      "Edit Pay the electricity bill Focus Reminder: 19:00 Repeats every month Subtasks: 0 of 1",
    ]);
    fireEvent.click(row.getByRole("button"));
    expect(onEdit.mock.calls.map(([task]) => task.id)).toEqual(["bills"]);
    expect(onToggle).not.toHaveBeenCalled();

    fireEvent.click(row.getByRole("checkbox", { name: BILL.text }));
    expect(onToggle).toHaveBeenCalledOnce();
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it.each([
    { repeat: "daily", said: "Repeats every day" },
    { repeat: "weekly", said: "Repeats every week" },
    { repeat: "monthly", said: "Repeats every month" },
  ] as const)(
    "spec 015, AC-14: a $repeat repeat and a reminder show on the row, with a text for a screen reader",
    ({ repeat, said }) => {
      renderList({ ...BILL, when: "today", repeat });
      const row = screen.getByText(BILL.text).closest("li");

      expect(row?.textContent).toContain("Reminder: 19:00");
      expect(row?.textContent).toContain(said);
    },
  );
});
