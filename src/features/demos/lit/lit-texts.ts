import type { Locale } from "@/lib/locales";
import type { Attribute } from "./guess-attribute";
import type { SampleTaskId, Score } from "./lit-state";

type LitTexts = {
  level: string;
  attributes: Record<Attribute, string>;
  fieldLabel: string;
  examplesLabel: string;
  examples: readonly [string, string, string];
  add: string;
  // Before the guessed attribute, while the person types.
  guess: string;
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
      `Level ${String(level)}, ${String(xp)} of 100 XP.`,
    added: (task, attribute) => `Task added to ${attribute}: ${task}.`,
    completed: (task, attribute) => `${task}: done, +20 XP in ${attribute}.`,
    levelUp: (level) => `You reached level ${String(level)}!`,
    reopened: (task, attribute) =>
      `${task}: open again, −20 XP in ${attribute}.`,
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
      `Nível ${String(level)}, ${String(xp)} de 100 XP.`,
    added: (task, attribute) => `Tarefa adicionada em ${attribute}: ${task}.`,
    completed: (task, attribute) => `${task}: feita, +20 XP em ${attribute}.`,
    levelUp: (level) => `Você chegou ao nível ${String(level)}!`,
    reopened: (task, attribute) =>
      `${task}: aberta de novo, −20 XP em ${attribute}.`,
    moved: (task, attribute) => `${task}: agora em ${attribute}.`,
  },
};
