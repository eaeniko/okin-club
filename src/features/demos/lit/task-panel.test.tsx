import {
  fireEvent,
  render,
  screen,
  within,
  type ByRoleOptions,
} from "@testing-library/react";
import { Fragment, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import type { TaskEntry } from "./lit-state";
import { NO_DETAILS } from "./task-details";
import { TaskPanel } from "./task-panel";
import { startsWith } from "../../../../tests/starts-with";

vi.mock("@/components/ui/reaction-layer", () => ({ ReactionLayer: Fragment }));

const EMPTY: TaskEntry = { ...NO_DETAILS, text: "", attribute: null };
const STUDY = "Study English";
const MORE = "More options";
const FIRST_SUBTASK = "Subtask 1";
const ADD_SUBTASK = "Add a subtask";
const WORDS = {
  en: {
    title: "New task",
    field: "What do you want to do?",
    add: "Add",
    more: MORE,
    fewer: "Fewer options",
    notice: "Nothing stays saved: it is a demo",
    noName: "Give the task a name first.",
    rows: [
      "When Today",
      "Reminder None",
      "Repeat Never",
      "Subtasks Add",
      "Attribute Intelligence · automatic",
    ],
  },
  pt: {
    title: "Nova tarefa",
    field: "O que você quer fazer?",
    add: "Adicionar",
    more: "Mais opções",
    fewer: "Menos opções",
    notice: "Nada fica salvo: é uma demonstração",
    noName: "Dê um nome à tarefa primeiro.",
    rows: [
      "Quando Hoje",
      "Lembrete Nenhum",
      "Repetir Nunca",
      "Subtarefas Adicionar",
      "Atributo Inteligência · automático",
    ],
  },
} as const;

const onSave = vi.fn<(entry: TaskEntry) => void>();

type HarnessProps = Readonly<{
  start?: Partial<TaskEntry>;
  isNew?: boolean;
  locale?: Locale;
}>;

function Harness({ start, isNew = true, locale = "en" }: HarnessProps) {
  const [entry, setEntry] = useState<TaskEntry>({ ...EMPTY, ...start });
  return (
    <TaskPanel
      locale={locale}
      entry={entry}
      onEntry={setEntry}
      onSave={() => {
        onSave(entry);
      }}
      onClose={() => undefined}
      isNew={isNew}
    />
  );
}

const panel = () => screen.getByRole("dialog");
const field = (name: string = WORDS.en.field) =>
  screen.getByRole<HTMLInputElement>("textbox", { name });
const button = (name: ByRoleOptions["name"]) =>
  screen.getByRole("button", { name });
const press = (name: ByRoleOptions["name"]) => {
  fireEvent.click(button(name));
};
function write(text: string, name?: string) {
  fireEvent.change(field(name), { target: { value: text } });
}
const readInvalid = (input: HTMLElement) => input.getAttribute("aria-invalid");
// Without the X and the two buttons at the end.
const readRows = () =>
  within(panel())
    .getAllByRole("button")
    .slice(1, -2)
    .map(({ textContent }) => textContent);
const readChoices = () =>
  within(screen.getByRole("group"))
    .getAllByRole("button")
    .map((choice) => [
      choice.textContent,
      choice.getAttribute("aria-pressed") === "true",
    ]);

beforeEach(() => {
  onSave.mockClear();
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

describe.each(["en", "pt"] as const)(
  "the panel of a new task in %s",
  (locale) => {
    const words = WORDS[locale];

    it("spec 015, AC-11, AC-16: it has a name, More options and Add, says that nothing is saved, and does not speak of the attribute", () => {
      render(<Harness locale={locale} />);
      write(STUDY, words.field);

      expect(panel().getAttribute("aria-labelledby")).toBe(
        screen.getByRole("heading", { name: words.title }).id,
      );
      expect(document.activeElement).toBe(field(words.field));
      expect(button(words.more).getAttribute("aria-expanded")).toBe("false");
      expect(button(words.add)).toBeDefined();
      expect(readRows()).toEqual([]);
      expect(panel().textContent).toContain(words.notice);
      expect(panel().textContent).not.toMatch(/Intelligence|Inteligência/);
    });

    it("spec 015, AC-12: More options has the five, the attribute last, and closes again", () => {
      render(<Harness locale={locale} start={{ text: STUDY }} />);

      press(words.more);
      expect(readRows()).toEqual(words.rows);
      expect(button(words.fewer).getAttribute("aria-expanded")).toBe("true");

      press(words.fewer);
      expect(readRows()).toEqual([]);
    });

    it.each(["", "   "])(
      "spec 015: with %j as a name it says why nothing is created, and the field keeps the focus",
      (text) => {
        render(<Harness locale={locale} start={{ text }} />);
        const input = field(words.field);
        expect(readInvalid(input)).toBe("false");

        button(words.add).focus();
        press(words.add);

        expect(onSave).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(input);
        expect(readInvalid(input)).toBe("true");
        const reason = document.getElementById(
          input.getAttribute("aria-describedby") ?? "",
        );
        expect(reason?.textContent).toBe(words.noName);
        expect(reason?.closest("[aria-live=polite]")).not.toBeNull();

        write(STUDY, words.field);
        expect(readInvalid(input)).toBe("false");
        expect(screen.queryByText(words.noName)).toBeNull();
      },
    );
  },
);

describe("TaskPanel", () => {
  it("spec 015, AC-11: a name is enough: Enter in the field sends it, with everything automatic", () => {
    render(<Harness />);
    write(STUDY);

    fireEvent.submit(field());

    expect(onSave).toHaveBeenCalledExactlyOnceWith({ ...EMPTY, text: STUDY });
  });

  it.each([
    {
      row: "When",
      choices: ["Today", "Tomorrow"],
      pick: "Tomorrow",
      saved: { when: "tomorrow" },
    },
    {
      row: "Reminder",
      choices: ["None", "08:00", "12:00", "15:00", "19:00", "21:00"],
      pick: "19:00",
      saved: { reminder: "19:00" },
    },
    {
      row: "Repeat",
      choices: ["Never", "Every day", "Every week", "Every month"],
      pick: "Every week",
      saved: { repeat: "weekly" },
    },
    {
      row: "Attribute",
      choices: ["Automatic", "Strength", "Intelligence", "Vigor", "Focus"],
      pick: "Focus",
      saved: { attribute: "focus" },
    },
  ] as const)(
    "spec 015, AC-12: $row opens its choices in the place of the list, with Back, and then shows the one chosen",
    ({ row, choices, pick, saved }) => {
      render(<Harness start={{ text: STUDY }} />);
      press(MORE);
      press(startsWith(`${row} `));

      expect(screen.getByRole("heading", { name: row })).toBeDefined();
      expect(screen.getByRole("group", { name: row })).toBeDefined();
      expect(readChoices()).toEqual(
        choices.map((name, index) => [name, index === 0]),
      );
      expect(document.activeElement).toBe(button(choices[0]));
      expect(screen.queryByRole("textbox")).toBeNull();
      expect(screen.queryByRole("button", { name: "Add" })).toBeNull();

      press("Back");
      expect(document.activeElement).toBe(button(startsWith(`${row} `)));
      press(startsWith(`${row} `));
      press(pick);

      expect(document.activeElement).toBe(button(`${row} ${pick}`));
      press("Add");
      expect(onSave).toHaveBeenCalledExactlyOnceWith({
        ...EMPTY,
        text: STUDY,
        ...saved,
      });
    },
  );

  it("spec 015, AC-12: Automatic can be chosen back, and follows the words", () => {
    render(<Harness start={{ text: STUDY, attribute: "focus" }} />);
    press("Attribute Focus");
    press("Automatic");
    expect(button("Attribute Intelligence · automatic")).toBeDefined();

    write("Run");
    expect(button("Attribute Vigor · automatic")).toBeDefined();
    write("");
    expect(button("Attribute Automatic")).toBeDefined();
  });

  it("spec 015: a task half written with an option chosen opens with the options in view", () => {
    render(<Harness start={{ text: STUDY, when: "tomorrow" }} />);

    expect(button("When Tomorrow")).toBeDefined();
  });

  it("spec 015, AC-13: a task that exists opens with its options, Save, and the focus on the title", () => {
    render(<Harness isNew={false} start={{ text: "Run 3 km" }} />);
    const title = screen.getByRole("heading", { name: "Edit task" });

    expect(document.activeElement).toBe(title);
    expect(field().value).toBe("Run 3 km");
    expect(readRows()).toHaveLength(5);
    expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
    press("Save");
    expect(onSave).toHaveBeenCalledOnce();
  });

  it("spec 002, AC-9: a spell checker that works online never gets what is written in any field", () => {
    render(<Harness />);
    const expectPrivate = (input: HTMLElement) => {
      expect(input.getAttribute("spellcheck")).toBe("false");
      expect(input.getAttribute("autocomplete")).toBe("off");
    };

    expectPrivate(field());
    press(MORE);
    press("Subtasks Add");
    expectPrivate(field(FIRST_SUBTASK));
  });
});

describe("the subtasks of a task", () => {
  const texts = () =>
    screen.getAllByRole<HTMLInputElement>("textbox").map(({ value }) => value);

  function openSubtasks(names: readonly string[] = []) {
    render(
      <Harness
        isNew={false}
        start={{
          text: STUDY,
          subtasks: names.map((text, index) => ({
            id: `old-${String(index)}`,
            text,
            isDone: false,
          })),
        }}
      />,
    );
    press(/^Subtasks /);
  }

  it("spec 015, AC-12: it starts with one to write, Enter goes to the next, and the row then says how many", () => {
    openSubtasks();
    expect(document.activeElement).toBe(field(FIRST_SUBTASK));

    write("Verbs", FIRST_SUBTASK);
    fireEvent.keyDown(field(FIRST_SUBTASK), { key: "Enter" });
    expect(document.activeElement).toBe(field("Subtask 2"));
    fireEvent.keyDown(field("Subtask 2"), { key: "Enter" });
    expect(texts()).toEqual(["Verbs", ""]);

    press("Back");
    press("Subtasks 1");
    expect(texts()).toEqual(["Verbs"]);
    press("Back");
    press("Save");
    const [saved] = onSave.mock.calls.at(-1) ?? [];
    expect(saved?.subtasks.map(({ text }) => text)).toEqual(["Verbs"]);
  });

  it("spec 015, AC-12: the fifth is the last one, and it says so", () => {
    openSubtasks(["1", "2", "3", "4"]);
    expect(screen.queryByText("Up to 5 subtasks.")).toBeNull();

    press(ADD_SUBTASK);

    expect(document.activeElement).toBe(field("Subtask 5"));
    expect(screen.queryByRole("button", { name: ADD_SUBTASK })).toBeNull();
    expect(screen.getByText("Up to 5 subtasks.")).toBeDefined();
    write("5", "Subtask 5");
    fireEvent.keyDown(field("Subtask 5"), { key: "Enter" });
    expect(texts()).toHaveLength(5);
  });

  it("spec 015: one taken away leaves the focus on the next, or on the button that adds", () => {
    openSubtasks(["Verbs", "Nouns"]);

    press("Remove Verbs");
    expect(texts()).toEqual(["Nouns"]);
    expect(document.activeElement).toBe(field(FIRST_SUBTASK));

    press("Remove Nouns");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(document.activeElement).toBe(button(ADD_SUBTASK));
  });

  it("spec 015: each new one has an id of its own, also after another was taken away", () => {
    openSubtasks(["Verbs"]);
    press(ADD_SUBTASK);
    write("Nouns", "Subtask 2");
    press("Remove Nouns");
    press(ADD_SUBTASK);
    write("Songs", "Subtask 2");
    press(ADD_SUBTASK);
    write("Films", "Subtask 3");
    press("Back");
    press("Save");

    const ids = onSave.mock.calls.at(-1)?.[0].subtasks.map(({ id }) => id);
    expect(new Set(ids).size).toBe(3);
  });
});
