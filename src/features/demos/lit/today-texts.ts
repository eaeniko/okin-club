import type { Locale } from "@/lib/locales";

type TodayTexts = {
  attributeGroup: string;
  quest: { title: string; name: string; pages: string };
  assistant: {
    title: string;
    planned: string;
    // What the person would have said.
    sentence: string;
    found: string;
    // Each one goes to the attribute that the guess gives, as if the person had written it.
    tasks: readonly [string, string];
    and: string;
    question: string;
    add: string;
    added: string;
    note: string;
    // Told to a screen reader, with the two tasks and their attributes.
    result: (first: string, second: string) => string;
  };
};

export const TODAY_TEXTS: Record<Locale, TodayTexts> = {
  en: {
    attributeGroup: "Not this one? Pick the right one:",
    quest: {
      title: "Quest of the week",
      name: "Read 100 pages",
      pages: "pages",
    },
    assistant: {
      title: "Assistant",
      planned: "Planned",
      sentence: "“Today I need to buy fruit and study English.”",
      found: "I found two tasks:",
      tasks: ["Buy fruit", "Study English"],
      and: "and",
      question: "Add them?",
      add: "Add both",
      added: "They are on your list",
      note: "A ready-made example, with no AI on this page. The idea: it only suggests, and nothing enters your list until you confirm.",
      result: (first, second) => `Two tasks added: ${first} and ${second}.`,
    },
  },
  pt: {
    attributeGroup: "Não é esse? Escolha o certo:",
    quest: {
      title: "Missão da semana",
      name: "Ler 100 páginas",
      pages: "páginas",
    },
    assistant: {
      title: "Assistente",
      planned: "Planejado",
      sentence: "“Hoje eu preciso comprar fruta e estudar inglês.”",
      found: "Entendi duas tarefas:",
      tasks: ["Comprar fruta", "Estudar inglês"],
      and: "e",
      question: "Coloco na lista?",
      add: "Adicionar as duas",
      added: "Entraram na sua lista",
      note: "Exemplo pronto, sem IA nesta página. A ideia: ela só sugere, e nada entra na lista sem você confirmar.",
      result: (first, second) =>
        `Duas tarefas adicionadas: ${first} e ${second}.`,
    },
  },
};
