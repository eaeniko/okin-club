import type { Locale } from "@/lib/locales";
import {
  INTERNET_REMINDER,
  type OfferPhrase,
  type Phrase,
} from "./assistant-replies";
import { LIT_TEXTS } from "./lit-texts";

type OfferTexts = Readonly<{
  found: string;
  // Each one goes to the attribute that the guess gives, as if the person had written it.
  tasks: readonly string[];
  // After the tasks.
  question: string;
  add: string;
  added: string;
}>;

type AssistantTexts = {
  planned: string;
  // Who speaks, told only to a screen reader.
  person: string;
  oki: string;
  invite: string;
  phrases: Record<Phrase, string>;
  offers: Record<OfferPhrase, OfferTexts>;
  // Before the name of a task, and after it: with the time of its reminder, when it has one.
  start: string;
  why: (reminder: string | null) => string;
  allDone: string;
  // With no task for today, nothing was done either.
  noTasks: string;
  // In the drawing of a place to write.
  soon: string;
  note: string;
};

export const ASSISTANT_TEXTS: Record<Locale, AssistantTexts> = {
  en: {
    planned: "Planned",
    person: "You:",
    oki: "Oki:",
    invite: "Pick a phrase to see an example.",
    phrases: {
      errands: LIT_TEXTS.en.notes.errands,
      internet: `Remind me to pay the internet bill at ${INTERNET_REMINDER}.`,
      first: "What do I do first?",
    },
    offers: {
      errands: {
        found: "I found two tasks:",
        tasks: ["Buy fruit", "Study English"],
        question: ". Add them?",
        add: "Add both",
        added: "They are on your list",
      },
      internet: {
        found: "I found one task for today:",
        tasks: ["Pay the internet bill"],
        question: `, with a reminder at ${INTERNET_REMINDER}. Add it?`,
        add: "Add it",
        added: "It is on your list",
      },
    },
    start: "Start with",
    why: (reminder) =>
      reminder === null
        ? "it is the first on your list."
        : `its reminder is at ${reminder}.`,
    allDone: "All done: nothing left for today.",
    noTasks: "There is nothing for today. Do only what you want to.",
    soon: "Coming soon: write here",
    note: "A ready-made example, with no AI on this page. The idea: it only suggests, and nothing enters your list until you confirm.",
  },
  pt: {
    planned: "Planejado",
    person: "Você:",
    oki: "Oki:",
    invite: "Escolha uma frase para ver um exemplo.",
    phrases: {
      errands: LIT_TEXTS.pt.notes.errands,
      internet: `Me lembre de pagar a internet às ${INTERNET_REMINDER}.`,
      first: "O que eu faço primeiro?",
    },
    offers: {
      errands: {
        found: "Entendi duas tarefas:",
        tasks: ["Comprar fruta", "Estudar inglês"],
        question: ". Coloco na lista?",
        add: "Adicionar as duas",
        added: "Entraram na sua lista",
      },
      internet: {
        found: "Entendi uma tarefa para hoje:",
        tasks: ["Pagar a internet"],
        question: `, com lembrete às ${INTERNET_REMINDER}. Coloco na lista?`,
        add: "Adicionar",
        added: "Entrou na sua lista",
      },
    },
    start: "Comece por",
    why: (reminder) =>
      reminder === null
        ? "é a primeira da sua lista."
        : `o lembrete é às ${reminder}.`,
    allDone: "Tudo feito: não falta nada para hoje.",
    noTasks: "Não há nada para hoje. Faça só o que quiser.",
    soon: "Em breve: escreva aqui",
    note: "Exemplo pronto, sem IA nesta página. A ideia: ela só sugere, e nada entra na lista sem você confirmar.",
  },
};
