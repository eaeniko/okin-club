import {
  fireEvent,
  render,
  screen,
  within,
  type ByRoleOptions,
} from "@testing-library/react";
import { Fragment } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import LitDemo from "./lit-demo";
import { startsWith } from "../../../../tests/starts-with";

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
const INVITE = "Pick a phrase to see an example.";
const ERRANDS = "Today I need to buy fruit and study English.";
const INTERNET = "Remind me to pay the internet bill at 19:00.";
const FIRST = "What do I do first?";
const FIRST_PT = "O que eu faço primeiro?";
const PAY = "Pay the internet bill";
const BILL = "Pay the electricity bill";
const GYM = "Go to the gym";
// The second click of a double one.
const SECOND_CLICK = { detail: 2 };

const goTo = (name: string) => {
  fireEvent.click(screen.getByRole("tab", { name }));
};
const button = (name: ByRoleOptions["name"]) =>
  screen.getByRole("button", { name });
const press = (name: ByRoleOptions["name"]) => {
  fireEvent.click(button(name));
};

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
const finish = (name: string) => {
  fireEvent.click(screen.getByRole("checkbox", { name }));
};
const readTalk = () =>
  within(screen.getByRole("list"))
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent);
const readChoices = (name = INVITE) =>
  within(screen.getByRole("group", { name }))
    .getAllByRole("button")
    .map(({ textContent }) => textContent);

function writeTask(text: string) {
  press("Create");
  fireEvent.click(screen.getByRole("menuitem", { name: "New task" }));
  fireEvent.change(screen.getByLabelText("What do you want to do?"), {
    target: { value: text },
  });
  press("Add");
}

beforeEach(() => {
  react.mockClear();
  // jsdom draws nothing, so it has nowhere to scroll to, and it has no modal dialogs.
  Element.prototype.scrollIntoView = () => undefined;
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

const LANGUAGES = [
  {
    locale: "en",
    title: TITLE,
    planned: "Planned",
    invite: INVITE,
    answers: [
      [
        ERRANDS,
        "I found two tasks: Buy fruit (Vigor) and Study English (Intelligence). Add them?",
      ],
      [
        INTERNET,
        "I found one task for today: Pay the internet bill (Focus), with a reminder at 19:00. Add it?",
      ],
      [FIRST, "Start with Pay the electricity bill: its reminder is at 19:00."],
    ],
    you: "You:",
    offers: ["Add both", "Add it"],
    soon: "Coming soon: write here",
    note: "A ready-made example, with no AI on this page. The idea: it only suggests, and nothing enters your list until you confirm.",
  },
  {
    locale: "pt",
    title: "Assistente",
    planned: "Planejado",
    invite: "Escolha uma frase para ver um exemplo.",
    answers: [
      [
        "Hoje eu preciso comprar fruta e estudar inglês.",
        "Entendi duas tarefas: Comprar fruta (Vigor) e Estudar inglês (Inteligência). Coloco na lista?",
      ],
      [
        "Me lembre de pagar a internet às 19:00.",
        "Entendi uma tarefa para hoje: Pagar a internet (Foco), com lembrete às 19:00. Coloco na lista?",
      ],
      [FIRST_PT, "Comece por Pagar a conta de luz: o lembrete é às 19:00."],
    ],
    you: "Você:",
    offers: ["Adicionar as duas", "Adicionar"],
    soon: "Em breve: escreva aqui",
    note: "Exemplo pronto, sem IA nesta página. A ideia: ela só sugere, e nada entra na lista sem você confirmar.",
  },
] as const;

describe("spec 015, AC-20, AC-20b: the planned assistant", () => {
  it.each(LANGUAGES)(
    "in $locale it starts with an invitation and three phrases, marked as planned, with a place to write that is only a drawing",
    ({ locale, title, planned, invite, answers, soon, note }) => {
      const { container } = renderAssistant(locale, title);

      const heading = screen.getByRole("heading", { level: 3, name: title });
      expect(heading.nextElementSibling?.textContent).toBe(planned);
      expect(readTalk()).toEqual([`Oki: ${invite}`]);
      expect(readChoices(invite)).toEqual(answers.map(([phrase]) => phrase));
      expect(screen.getByText(note)).toBeDefined();
      const place = screen.getByText(soon);
      expect(place.closest("[role], [tabindex], button, label")).toBe(
        screen.getByRole("tabpanel"),
      );
      expect(screen.queryByRole("textbox")).toBeNull();
      expect(
        container.querySelector("input, textarea, [contenteditable]"),
      ).toBeNull();
    },
  );

  it("is no longer in Today", () => {
    render(<LitDemo locale="en" effectsTexts={EFFECTS_TEXTS} />);

    expect(screen.queryByText(INVITE)).toBeNull();
    expect(screen.queryByRole("heading", { name: TITLE })).toBeNull();
  });
});

describe("spec 015, AC-20a: the three phrases", () => {
  it.each(LANGUAGES)(
    "in $locale a phrase pressed becomes a message, leaves the choices and is answered at once, with the focus on the answer",
    ({ locale, title, invite, answers, you, offers }) => {
      renderAssistant(locale, title);
      const talk = [`Oki: ${invite}`];

      for (const [index, [phrase, answer]] of answers.entries()) {
        press(phrase);

        const offer = offers[index] ?? "";
        talk.push(`${you} ${phrase}`, `Oki: ${answer}${offer}`);
        expect(readTalk()).toEqual(talk);
        expect(document.activeElement?.textContent).toBe(`Oki: ${answer}`);
        const left = answers.slice(index + 1).map(([name]) => name);
        if (left.length > 0) expect(readChoices(invite)).toEqual(left);
        else expect(screen.queryByRole("group")).toBeNull();
      }
      // The focus says the answer: a message too would say it twice.
      expect(react).not.toHaveBeenCalled();
    },
  );

  it("the rest of a double click does not press the phrase that comes to the same place", () => {
    renderAssistant();

    press(ERRANDS);
    fireEvent.click(button(INTERNET), SECOND_CLICK);

    expect(readChoices()).toEqual([INTERNET, FIRST]);
  });

  it("the conversation, in the order of the presses, is there after another screen, and does not take the focus again", () => {
    renderAssistant();
    press(FIRST);
    press(ERRANDS);
    const before = readTalk();

    goTo("Today");
    goTo(TITLE);

    expect(before).toHaveLength(5);
    expect(readTalk()).toEqual(before);
    expect(readChoices()).toEqual([INTERNET]);
    expect(screen.getByRole("tabpanel").contains(document.activeElement)).toBe(
      false,
    );
  });

  it("does not depend on the notes: without the one with the same words, nothing changes here", () => {
    renderAssistant();
    const readScreen = () => screen.getByRole("tabpanel").textContent;
    const before = readScreen();

    goTo("Notes");
    press(/^Archive Today I need/);
    goTo(TITLE);

    expect(readScreen()).toBe(before);
  });
});

describe("spec 015, AC-20a: what is offered", () => {
  it("Add both puts the two in the list once, answers on the button, and stays used after another screen", () => {
    renderAssistant();
    press(ERRANDS);
    const add = button("Add both");

    fireEvent.click(add);
    fireEvent.click(add, SECOND_CLICK);
    fireEvent.click(add);

    expect(add.textContent).toBe("They are on your list");
    expect(screen.getByRole("tab", { selected: true }).textContent).toBe(TITLE);
    expect(react).toHaveBeenCalledExactlyOnceWith(add, {
      kind: "save",
      gain: "+2",
      message:
        "Task added to Vigor: Buy fruit. Task added to Intelligence: Study English.",
    });
    goTo("Today");
    expect(taskTexts().slice(0, 3)).toEqual([
      "Buy fruit",
      "Study English",
      BILL,
    ]);
    expect(taskTexts()).toHaveLength(6);
    finish("Buy fruit");
    goTo(TITLE);
    const used = button("They are on your list");
    expect(used.getAttribute("aria-disabled")).toBe("true");
    react.mockClear();
    fireEvent.click(used);
    expect(react).not.toHaveBeenCalled();
  });

  it("Add it puts the internet in the list once, for today at 19:00, and the bell counts it", () => {
    renderAssistant();
    press(INTERNET);
    expect(button("Reminders, 1 for today")).toBeDefined();
    const add = button("Add it");

    fireEvent.click(add);
    fireEvent.click(add, SECOND_CLICK);
    fireEvent.click(add);

    expect(add.textContent).toBe("It is on your list");
    expect(react).toHaveBeenCalledExactlyOnceWith(add, {
      kind: "save",
      gain: "+1",
      message: "Task added to Focus: Pay the internet bill.",
    });
    expect(button("Reminders, 2 for today")).toBeDefined();
    goTo("Today");
    expect(taskTexts()).toHaveLength(5);
    const row = screen.getByRole("checkbox", { name: PAY }).closest("li");
    expect(row?.textContent).toContain("19:00");
  });

  it("one offer accepted leaves the other one waiting, and so does the same task written by the person", () => {
    renderAssistant();
    writeTask(PAY);
    goTo(TITLE);
    press(INTERNET);
    press(ERRANDS);

    press("Add both");

    expect(button("Add it").getAttribute("aria-disabled")).toBe("false");
    press("Add it");
    goTo("Today");
    expect(taskTexts().filter((text) => text === PAY)).toHaveLength(2);
  });
});

describe("spec 015: an offer accepted with a search on in Today", () => {
  it("clears it: the new tasks are in view there", () => {
    renderAssistant();
    goTo("Today");
    const search = () =>
      screen.getByRole<HTMLInputElement>("textbox", { name: "Search tasks" });
    fireEvent.change(search(), { target: { value: "gym" } });
    goTo(TITLE);
    press(ERRANDS);
    press("Add both");
    goTo("Today");

    expect(search().value).toBe("");
    expect(taskTexts()).toContain("Buy fruit");
  });
});

describe("spec 015, AC-20a: what do I do first?", () => {
  const readAnswer = () => readTalk().at(-1);

  it("with no reminder left names the first of the list, and keeps its answer when that task is finished", () => {
    renderAssistant();
    goTo("Today");
    finish(BILL);
    goTo(TITLE);
    press(FIRST);
    const answer = `Oki: Start with ${GYM}: it is the first on your list.`;
    expect(readAnswer()).toBe(answer);

    goTo("Today");
    finish(GYM);
    goTo(TITLE);

    expect(readAnswer()).toBe(answer);
  });

  it("a task of the person is named as it was typed, never as markup", () => {
    const { container } = renderAssistant();
    goTo("Today");
    finish(BILL);
    writeTask("<b>hi</b>");
    goTo(TITLE);

    press(FIRST);

    expect(readAnswer()).toContain("Start with <b>hi</b>:");
    expect(container.querySelector("b")).toBeNull();
  });

  it.each([
    {
      locale: "en",
      tabs: ["Today", TITLE],
      tasks: [BILL, GYM],
      phrase: FIRST,
      answer: "Oki: All done: nothing left for today.",
    },
    {
      locale: "pt",
      tabs: ["Hoje", "Assistente"],
      tasks: ["Pagar a conta de luz", "Ir à academia"],
      phrase: FIRST_PT,
      answer: "Oki: Tudo feito: não falta nada para hoje.",
    },
  ] as const)(
    "in $locale, with every task done it says so and offers nothing",
    ({ locale, tabs: [today, title], tasks, phrase, answer }) => {
      renderAssistant(locale, title);
      goTo(today);
      for (const task of tasks) finish(task);
      goTo(title);

      press(phrase);

      expect(readAnswer()).toBe(answer);
      expect(within(screen.getByRole("list")).queryByRole("button")).toBeNull();
    },
  );

  it.each([
    {
      locale: "en",
      tabs: ["Today", TITLE],
      names: [BILL, GYM, "Read ten pages", "Run 3 km"],
      edit: ["Edit", "When", "Tomorrow", "Save"],
      phrase: FIRST,
      answer: "Oki: There is nothing for today. Do only what you want to.",
    },
    {
      locale: "pt",
      tabs: ["Hoje", "Assistente"],
      names: [
        "Pagar a conta de luz",
        "Ir à academia",
        "Ler dez páginas",
        "Correr 3 km",
      ],
      edit: ["Editar", "Quando", "Amanhã", "Salvar"],
      phrase: FIRST_PT,
      answer: "Oki: Não há nada para hoje. Faça só o que quiser.",
    },
  ] as const)(
    "in $locale, with every task moved to tomorrow it does not say that all is done, and keeps that answer when one comes back",
    ({ locale, tabs, names, edit, phrase, answer }) => {
      const [today, title] = tabs;
      const [open, when, tomorrow, save] = edit;
      renderAssistant(locale, title);
      goTo(today);
      const move = (name: string, day: string) => {
        press(startsWith(`${open} ${name}`));
        press(startsWith(`${when} `));
        press(day);
        press(save);
      };
      for (const name of names) move(name, tomorrow);
      goTo(title);
      press(phrase);
      expect(readAnswer()).toBe(answer);

      goTo(today);
      move(names[0], today);
      finish(names[0]);
      goTo(title);
      expect(readAnswer()).toBe(answer);
    },
  );
});
