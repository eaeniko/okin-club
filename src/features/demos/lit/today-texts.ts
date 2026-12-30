import type { Locale } from "@/lib/locales";
import type { TaskDetails } from "./task-details";

// How often a task comes back, when it does.
type RepeatName = Exclude<TaskDetails["repeat"], "never">;

type RowTexts = {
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
  // In the place of the count, with every task on another day.
  noTasks: string;
  groups: Record<"todo" | "tomorrow" | "done", string>;
  search: {
    label: string;
    clear: string;
    found: (count: number) => string;
    nothing: string;
    clearAll: string;
  };
  row: RowTexts;
  // "of" is between the pages read and the whole.
  quest: { title: string; name: string; of: string };
};

export const TODAY_TEXTS: Record<Locale, TodayTexts> = {
  en: {
    openProfile: "Open your profile",
    profile: "Your profile",
    create: "Create",
    close: "Close",
    newTask: "New task",
    count: (done, total) => `${String(done)} of ${String(total)} done`,
    noTasks: "Nothing for today",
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
    quest: {
      title: "Quest of the week",
      name: "Read 100 pages",
      of: "of",
    },
  },
  pt: {
    openProfile: "Abrir seu perfil",
    profile: "Seu perfil",
    create: "Criar",
    close: "Fechar",
    newTask: "Nova tarefa",
    count: (done, total) => `${String(done)} de ${String(total)} feitas`,
    noTasks: "Nada para hoje",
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
    quest: {
      title: "Missão da semana",
      name: "Ler 100 páginas",
      of: "de",
    },
  },
};
