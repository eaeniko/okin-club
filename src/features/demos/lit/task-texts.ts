import type { Locale } from "@/lib/locales";
import type { TaskOption } from "./task-options";
import type { TaskDetails } from "./task-details";

type TaskTexts = {
  // Before the words of a task, on the button that opens them.
  edit: string;
  editTask: string;
  // The name of the field, and what stands in it while it is empty.
  name: string;
  noName: string;
  moreOptions: string;
  fewerOptions: string;
  save: string;
  nothingSaved: string;
  // Under a field that takes no more letters.
  mostCharacters: (most: number) => string;
  options: Record<TaskOption, string>;
  when: Record<TaskDetails["when"], string>;
  noReminder: string;
  repeats: Record<TaskDetails["repeat"], string>;
  automatic: string;
  automaticNow: (attribute: string) => string;
  subtask: (position: number) => string;
  addSubtask: string;
  mostSubtasks: (most: number) => string;
  removeSubtask: (subtask: string) => string;
  // Told to a screen reader.
  addedForTomorrow: (task: string) => string;
  saved: (task: string) => string;
};

export const TASK_TEXTS: Record<Locale, TaskTexts> = {
  en: {
    edit: "Edit",
    editTask: "Edit task",
    name: "What do you want to do?",
    noName: "Give the task a name first.",
    moreOptions: "More options",
    fewerOptions: "Fewer options",
    save: "Save",
    nothingSaved: "Nothing stays saved: it is a demo",
    mostCharacters: (most) => `Up to ${String(most)} characters`,
    options: {
      when: "When",
      reminder: "Reminder",
      repeat: "Repeat",
      subtasks: "Subtasks",
      attribute: "Attribute",
    },
    when: { today: "Today", tomorrow: "Tomorrow" },
    noReminder: "None",
    repeats: {
      never: "Never",
      daily: "Every day",
      weekly: "Every week",
      monthly: "Every month",
    },
    automatic: "Automatic",
    automaticNow: (attribute) => `${attribute} · automatic`,
    subtask: (position) => `Subtask ${String(position)}`,
    addSubtask: "Add a subtask",
    mostSubtasks: (most) => `Up to ${String(most)} subtasks.`,
    removeSubtask: (subtask) => `Remove ${subtask}`,
    addedForTomorrow: (task) => `Task added for tomorrow: ${task}.`,
    saved: (task) => `${task}: saved.`,
  },
  pt: {
    edit: "Editar",
    editTask: "Editar tarefa",
    name: "O que você quer fazer?",
    noName: "Dê um nome à tarefa primeiro.",
    moreOptions: "Mais opções",
    fewerOptions: "Menos opções",
    save: "Salvar",
    nothingSaved: "Nada fica salvo: é uma demonstração",
    mostCharacters: (most) => `Até ${String(most)} caracteres`,
    options: {
      when: "Quando",
      reminder: "Lembrete",
      repeat: "Repetir",
      subtasks: "Subtarefas",
      attribute: "Atributo",
    },
    when: { today: "Hoje", tomorrow: "Amanhã" },
    noReminder: "Nenhum",
    repeats: {
      never: "Nunca",
      daily: "Todo dia",
      weekly: "Toda semana",
      monthly: "Todo mês",
    },
    automatic: "Automático",
    automaticNow: (attribute) => `${attribute} · automático`,
    subtask: (position) => `Subtarefa ${String(position)}`,
    addSubtask: "Adicionar subtarefa",
    mostSubtasks: (most) => `Até ${String(most)} subtarefas.`,
    removeSubtask: (subtask) => `Tirar ${subtask}`,
    addedForTomorrow: (task) => `Tarefa adicionada para amanhã: ${task}.`,
    saved: (task) => `${task}: salva.`,
  },
};
