import { act, fireEvent, render, screen } from "@testing-library/react";
import { Fragment } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import LitDemo from "./lit-demo";
import { START_PACE, takeRest } from "./lit-mode";
import { LitShowcase } from "./lit-showcase";
import { createTasks, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { readOkiLine } from "./oki-line";
import { SUBTASKS_MAX } from "./task-details";

const { react } = vi.hoisted(() => ({
  react: vi.fn<(target: Element, reaction: Reaction) => void>(),
}));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
  ReactionLayer: Fragment,
}));

// What the demo must never speak of (AC-14). "May" is left out: it is also a verb.
const FORBIDDEN_WORDS = new Set(
  [
    "price prices shop store bought coin coins",
    "preço preços loja lojas comprado comprada comprados compradas moeda moedas",
    "january february march april june july august september october november december",
    "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro",
    "rank ranking league leaderboard ranque liga placar",
  ].flatMap((line) => line.split(" ")),
);
const FORBIDDEN_MARKS = {
  "a price": /[$€£]/,
  "a year": /\b20\d\d\b/,
  "a day of a month": /\b\d{1,2}\/\d{1,2}\b/,
  "another person": /@\w/,
};

function findForbidden(text: string) {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const marks = Object.entries(FORBIDDEN_MARKS)
    .filter(([, pattern]) => pattern.test(text))
    .map(([what]) => what);
  return [...words.filter((word) => FORBIDDEN_WORDS.has(word)), ...marks];
}

const LANGUAGES = [
  {
    locale: "en",
    bad: "What if today goes wrong?",
    search: "Search tasks",
    press: [
      "Today I need to buy fruit and study English.",
      "Remind me to pay the internet bill at 19:00.",
      "What do I do first?",
      "Add both",
      "Add it",
      "Not today: use a rest day",
      "Switch now Relaxed",
      "Switch next season Challenge",
    ],
    // The ones that are only there for a moment.
    seen: [
      "Give the task a name first.",
      "Every month",
      "Up to 5 subtasks.",
      "Nothing found",
      "2 left.",
      "Just one left. No rush.",
      "All done!",
      "Today is a rest day.",
      "In Relaxed, a bad day changes nothing",
      "your free days count again in Challenge",
      "Write something first.",
      "Give the folder a name first.",
      "No notes in this folder",
      "A note keeps an idea that is not a task yet.",
      "Up to 12 folders.",
      "No reminders for today",
      "The demo sends no notifications",
      "It is on your list",
      "Start with",
      "Coming soon: write here",
    ],
    noAi: "with no AI on this page",
    ai: /\bAI\b/g,
  },
  {
    locale: "pt",
    bad: "E se hoje der tudo errado?",
    search: "Buscar tarefa",
    press: [
      "Hoje eu preciso comprar fruta e estudar inglês.",
      "Me lembre de pagar a internet às 19:00.",
      "O que eu faço primeiro?",
      "Adicionar as duas",
      "Adicionar",
      "Hoje não deu: usar folga",
      "Mudar agora Tranquilo",
      "Mudar na próxima temporada Desafio",
    ],
    seen: [
      "Dê um nome à tarefa primeiro.",
      "Todo mês",
      "Até 5 subtarefas.",
      "Nada encontrado",
      "Faltam 2.",
      "Só falta uma. Sem pressa.",
      "Tudo feito!",
      "Hoje é folga.",
      "No Tranquilo, um dia ruim não muda nada",
      "seus dias livres voltam a valer no Desafio",
      "Escreva algo primeiro.",
      "Dê um nome à pasta primeiro.",
      "Nenhuma anotação nesta pasta",
      "Uma anotação guarda uma ideia que ainda não é tarefa.",
      "Até 12 pastas.",
      "Nenhum lembrete para hoje",
      "A demonstração não envia avisos",
      "Entrou na sua lista",
      "Comece por",
      "Em breve: escreva aqui",
    ],
    noAi: "sem IA nesta página",
    ai: /\bIA\b/g,
  },
] as const;
type Language = (typeof LANGUAGES)[number];

// One space between two texts: together, the last word of one and the first of the next would be a single word.
function readTexts(container: Element) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const texts: string[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode.nodeValue ?? "");
  return texts.join(" ");
}

const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};

const press = (name: RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
};
const closePanel = () => {
  fireEvent(screen.getByRole("dialog"), new Event("close"));
};

const SUBTASKS_ROW = /^(Subtasks|Subtarefas) /;
const ADD_SUBTASK = /^(Add a subtask|Adicionar subtarefa)$/;

// The panel of a task: its error, and each option open.
function lookAtTaskPanel(look: () => void) {
  const more = screen.queryByRole("button", { name: /^(More|Mais) / });
  if (more) fireEvent.click(more);
  press(/^(Add|Adicionar)$/);
  look();
  for (const name of [
    /^(When|Quando) /,
    /^(Reminder|Lembrete) /,
    /^(Repeat|Repetir) /,
    SUBTASKS_ROW,
    /^(Attribute|Atributo) /,
  ]) {
    press(name);
    look();
    for (
      let step = 0;
      name === SUBTASKS_ROW && step < SUBTASKS_MAX;
      step += 1
    ) {
      const [blank] = screen.getAllByRole("textbox").slice(-1);
      if (blank) fireEvent.change(blank, { target: { value: "x" } });
      const add = screen.queryByRole("button", { name: ADD_SUBTASK });
      if (add) fireEvent.click(add);
      look();
    }
    press(/^(Back|Voltar)$/);
  }
}

// Every button of the test that is there now.
function pressAll(look: () => void, presses: readonly string[]) {
  for (const name of presses) {
    const button = screen.queryByRole("button", { name });
    if (!button) continue;
    fireEvent.click(button);
    look();
  }
}

// The profile: what each row opens, and every button of the test that is there.
function lookAtProfile(look: () => void, presses: readonly string[]) {
  press(/Open your profile$|seu perfil$/);
  look();
  pressAll(look, presses);
  for (const name of [
    /^(Free days|Dias livres) /,
    /^(Mode|Modo) /,
    /^(Effects|Efeitos) /,
  ]) {
    press(name);
    look();
    pressAll(look, presses);
    press(/^(Back|Voltar)$/);
  }
  press(/^(Achievements|Conquistas) /);
  look();
  press(/^(Back to|Voltar ao) /);
  closePanel();
}

function lookAtBell(look: () => void) {
  press(/^(Reminders|Lembretes), /);
  look();
  closePanel();
}

// The panels of a note and of a folder with their errors, the folders full, and every note archived.
function lookAtNotes(look: () => void) {
  press(/^(Create|Criar)$/);
  fireEvent.click(screen.getByRole("menuitem", { name: /note|anotação/ }));
  look();
  press(/^(Keep|Guardar)$/);
  look();
  press(/^(Folder|Pasta): /);
  look();
  closePanel();
  while (!screen.queryByText(/^(Up to 12 folders|Até 12 pastas)\.$/)) {
    press(/^(New folder|Nova pasta)$/);
    press(/^(Create folder|Criar pasta)$/);
    look();
    const folders = screen.getAllByRole("button", { pressed: false });
    const name = /^(Name of the folder|Nome da pasta)$/;
    fireEvent.change(screen.getByRole("textbox", { name }), {
      target: { value: `x${String(folders.length)}` },
    });
    press(/^(Create folder|Criar pasta)$/);
    look();
  }
  press(/^(All|Todas)$/);
  for (;;) {
    const [archive] = screen.queryAllByRole("button", {
      name: /^(Archive|Arquivar) /,
    });
    if (!archive) break;
    fireEvent.click(archive);
    act(() => {
      vi.runAllTimers();
    });
  }
  const closed = screen.queryByRole("button", {
    name: /^(Archived|Arquivadas) /,
    expanded: false,
  });
  if (closed) fireEvent.click(closed);
  look();
  const [back] = screen.getAllByRole("button", {
    name: /^(Bring back|Trazer de volta)/,
  });
  if (back) fireEvent.click(back);
  act(() => {
    vi.runAllTimers();
  });
}

// Every screen and panel before and after its actions, and every message told to a screen reader.
function collectWords({ locale, bad, press: presses, search }: Language) {
  const { container } = render(
    <LitDemo locale={locale} effectsTexts={EFFECTS_TEXTS} />,
  );
  const words = [readTexts(container)];
  const look = () => words.push(readTexts(container));
  const tabs = screen.getAllByRole("tab");
  lookAtBell(look);
  // Twice: the second time in the other mode.
  for (const tab of [...tabs, ...tabs]) {
    fireEvent.click(tab);
    look();
    // The profile and the panel of a new task are the same from every screen: once in each mode is enough.
    if (tab === tabs[0]) lookAtProfile(look, [bad, ...presses]);
    // Only the assistant has one of these on its screen.
    pressAll(look, presses);
    fireEvent.click(screen.getByRole("button", { name: /^(Create|Criar)$/ }));
    look();
    fireEvent.click(screen.getByRole("menuitem", { name: /task|tarefa/ }));
    look();
    if (tab === tabs[0]) lookAtTaskPanel(look);
    fireEvent(screen.getByRole("dialog"), new Event("close"));
    for (const box of screen.queryAllByRole("checkbox")) fireEvent.click(box);
    const [words] = screen.queryAllByRole("button", {
      name: /^(Edit|Editar) /,
    });
    if (!words) continue;
    const listSearch = screen.queryByRole("textbox", { name: search });
    if (!listSearch) {
      lookAtNotes(look);
      continue;
    }
    fireEvent.click(words);
    look();
    fireEvent.click(screen.getByRole("button", { name: /^(Save|Salvar)$/ }));
    act(() => {
      vi.runAllTimers();
    });
    for (const value of ["zebra", ""]) {
      fireEvent.change(screen.getByRole("textbox", { name: search }), {
        target: { value },
      });
      look();
    }
    // The tasks changed: with none left to remind of, or with one again.
    lookAtBell(look);
  }
  const messages = react.mock.calls.map(([, { gain, message }]) =>
    [gain, message].join(" "),
  );
  return [...words, ...messages];
}

// What the Oki says with two tasks left, with one, with none, with no task at all and on a rest day.
function collectOkiLines(locale: Locale) {
  const start = createTasks(
    LIT_TEXTS[locale].tasks,
    LIT_TEXTS[locale].subtasks,
  );
  const oneLeft = toggleTask(start, "train");
  return [
    ...[start, oneLeft, toggleTask(oneLeft, "bills")].map((tasks) => ({
      tasks,
      pace: START_PACE,
    })),
    { tasks: [], pace: START_PACE },
    { tasks: start, pace: takeRest(START_PACE) },
  ].map((state) => readOkiLine({ locale, state }));
}

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom draws nothing, so it has nowhere to scroll to.
  Element.prototype.scrollIntoView = () => undefined;
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
});

// It opens every screen and panel of LIT: with the whole suite on a busy machine, more than the 5 seconds a test has.
const WHOLE_DEMO_TIMEOUT = 30_000;

describe.each(LANGUAGES)("the words of LIT in $locale", (language) => {
  it(
    "spec 004, AC-14: no price, shop, date, ranking or other person, and AI only where it says there is none",
    { timeout: WHOLE_DEMO_TIMEOUT },
    () => {
      react.mockClear();
      const { container } = render(<LitShowcase locale={language.locale} />);
      const words = [
        readTexts(container),
        ...collectWords(language),
        ...collectOkiLines(language.locale),
      ];
      // All of them were pressed: the words after them were read too.
      expect(react.mock.calls.length).toBeGreaterThan(language.press.length);

      for (const text of new Set(words)) {
        expect(findForbidden(text)).toEqual([]);
        expect(text.replaceAll(language.noAi, "")).not.toMatch(language.ai);
      }
      const all = words.join(" ");
      for (const text of [language.noAi, ...language.seen])
        expect(all).toContain(text);
    },
  );
});

it("the search for forbidden words finds them", () => {
  expect(
    findForbidden("Na loja, em março: R$ 5 até 12/03/2027, com @ana"),
  ).toEqual(["loja", "março", ...Object.keys(FORBIDDEN_MARKS)]);
});
