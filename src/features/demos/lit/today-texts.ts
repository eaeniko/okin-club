import type { Locale } from "@/lib/locales";
import type { TaskDetails } from "./task-details";

// How often a task comes back, when it does.
type RepeatName = Exclude<TaskDetails["repeat"], "never">;

export type RowTexts = {
  // Before the time, told only to a screen reader.
  reminder: string;
  repeats: Record<RepeatName, string>;
  subtasks: string;
  countOf: (done: number, total: number) => string;
  // Told to a screen reader.
  subtaskDone: (subtask: string, count: string, task: string) => string;
  subtaskOpen: (subtask: string, count: string, task: string) => string;
};

type TodayTexts = {
  // After the level and the XP, in the name of the button.
  openProfile: string;
  profile: string;
  create: string;
  close: string;
  newTask: string;
  count: (done: number, total: number) => string;
  groups: Record<"todo" | "tomorrow" | "done", string>;
  search: {
    label: string;
    clear: string;
    found: (count: number) => string;
    nothing: string;
    clearAll: string;
  };
  row: RowTexts;
  attributeGroup: string;
  // "of" is between the pages read and the whole.
  quest: { title: string; name: string; of: string };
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
    openProfile: "Open your profile",
    profile: "Your profile",
    create: "Create",
    close: "Close",
    newTask: "New task",
    count: (done, total) => `${String(done)} of ${String(total)} done`,
    groups: { todo: "To do", tomorrow: "Tomorrow", done: "Done" },
    search: {
      label: "Search tasks",
      clear: "Clear",
      found: (count) => (count === 1 ? "1 task" : `${String(count)} tasks`),
      nothing: "Nothing found",
      clearAll: "Clear the search",
    },
    row: {
      reminder: "Reminder: ",
      repeats: {
        daily: "Repeats every day",
        weekly: "Repeats every week",
        monthly: "Repeats every month",
      },
      subtasks: "Subtasks: ",
      countOf: (done, total) => `${String(done)} of ${String(total)}`,
      subtaskDone: (subtask, count, task) =>
        `${subtask}: done. ${count} in ${task}.`,
      subtaskOpen: (subtask, count, task) =>
        `${subtask}: open again. ${count} in ${task}.`,
    },
    attributeGroup: "Not this one? Pick the right one:",
    quest: {
      title: "Quest of the week",
      name: "Read 100 pages",
      of: "of",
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
    openProfile: "Abrir seu perfil",
    profile: "Seu perfil",
    create: "Criar",
    close: "Fechar",
    newTask: "Nova tarefa",
    count: (done, total) => `${String(done)} de ${String(total)} feitas`,
    groups: { todo: "Para fazer", tomorrow: "Amanhã", done: "Feitas" },
    search: {
      label: "Buscar tarefa",
      clear: "Limpar",
      found: (count) => (count === 1 ? "1 tarefa" : `${String(count)} tarefas`),
      nothing: "Nada encontrado",
      clearAll: "Limpar a busca",
    },
    row: {
      reminder: "Lembrete: ",
      repeats: {
        daily: "Repete todo dia",
        weekly: "Repete toda semana",
        monthly: "Repete todo mês",
      },
      subtasks: "Subtarefas: ",
      countOf: (done, total) => `${String(done)} de ${String(total)}`,
      subtaskDone: (subtask, count, task) =>
        `${subtask}: feita. ${count} em ${task}.`,
      subtaskOpen: (subtask, count, task) =>
        `${subtask}: aberta de novo. ${count} em ${task}.`,
    },
    attributeGroup: "Não é esse? Escolha o certo:",
    quest: {
      title: "Missão da semana",
      name: "Ler 100 páginas",
      of: "de",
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
