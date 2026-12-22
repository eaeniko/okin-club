import type { Locale } from "@/lib/locales";
import type { Attribute } from "./guess-attribute";
import { LEVEL_XP, TASK_XP, type SampleTaskId, type Score } from "./lit-state";

type LitTexts = {
  level: string;
  attributes: Record<Attribute, string>;
  fieldLabel: string;
  examplesLabel: string;
  examples: readonly [string, string, string];
  add: string;
  // Over the four attributes, while the person types.
  guess: string;
  // Said when the person picks an example.
  guessed: (task: string, attribute: string) => string;
  guessHint: string;
  tasksTitle: string;
  tasks: Record<SampleTaskId, string>;
  changeAttribute: (task: string) => string;
  score: (score: Score) => string;
  added: (task: string, attribute: string) => string;
  completed: (task: string, attribute: string) => string;
  levelUp: (level: number) => string;
  reopened: (task: string, attribute: string) => string;
  moved: (task: string, attribute: string) => string;
};

export const LIT_TEXTS: Record<Locale, LitTexts> = {
  en: {
    level: "Level",
    attributes: {
      strength: "Strength",
      intelligence: "Intelligence",
      vigor: "Vigor",
      focus: "Focus",
    },
    fieldLabel: "What is on your day?",
    examplesLabel: "Try:",
    examples: ["Study English", "Drink water", "Tidy the desk"],
    add: "Add",
    guess: "Goes to",
    guessed: (task, attribute) => `${task}: goes to ${attribute}`,
    guessHint: "LIT picks the attribute from your words.",
    tasksTitle: "Today's tasks",
    tasks: {
      read: "Read ten pages",
      run: "Run 3 km",
      bills: "Pay the electricity bill",
      train: "Go to the gym",
    },
    changeAttribute: (task) => `change the attribute of ${task}`,
    score: ({ level, xp }) =>
      `Level ${String(level)}, ${String(xp)} of ${String(LEVEL_XP)} XP.`,
    added: (task, attribute) => `Task added to ${attribute}: ${task}.`,
    completed: (task, attribute) =>
      `${task}: done, +${String(TASK_XP)} XP in ${attribute}.`,
    levelUp: (level) => `You reached level ${String(level)}!`,
    reopened: (task, attribute) =>
      `${task}: open again, −${String(TASK_XP)} XP in ${attribute}.`,
    moved: (task, attribute) => `${task}: now in ${attribute}.`,
  },
  pt: {
    level: "Nível",
    attributes: {
      strength: "Força",
      intelligence: "Inteligência",
      vigor: "Vigor",
      focus: "Foco",
    },
    fieldLabel: "O que tem para hoje?",
    examplesLabel: "Tente:",
    examples: ["Estudar inglês", "Beber água", "Arrumar a mesa"],
    add: "Adicionar",
    guess: "Vai para",
    guessed: (task, attribute) => `${task}: vai para ${attribute}`,
    guessHint: "O LIT escolhe o atributo pelas suas palavras.",
    tasksTitle: "Tarefas de hoje",
    tasks: {
      read: "Ler dez páginas",
      run: "Correr 3 km",
      bills: "Pagar a conta de luz",
      train: "Ir à academia",
    },
    changeAttribute: (task) => `trocar o atributo de ${task}`,
    score: ({ level, xp }) =>
      `Nível ${String(level)}, ${String(xp)} de ${String(LEVEL_XP)} XP.`,
    added: (task, attribute) => `Tarefa adicionada em ${attribute}: ${task}.`,
    completed: (task, attribute) =>
      `${task}: feita, +${String(TASK_XP)} XP em ${attribute}.`,
    levelUp: (level) => `Você chegou ao nível ${String(level)}!`,
    reopened: (task, attribute) =>
      `${task}: aberta de novo, −${String(TASK_XP)} XP em ${attribute}.`,
    moved: (task, attribute) => `${task}: agora em ${attribute}.`,
  },
};
