import type { Locale } from "@/lib/locales";
import type { Attribute } from "./guess-attribute";
import type { Mode } from "./lit-mode";
import type { SampleFolderId, SampleNoteId } from "./lit-notes";
import {
  LEVEL_XP,
  TASK_XP,
  type SampleSubtaskId,
  type SampleTaskId,
  type Score,
} from "./lit-state";

export const LIT_TABS = ["today", "notes", "achievements"] as const;
export type LitTab = (typeof LIT_TABS)[number];

export const GIVEN_BACK = `−${String(TASK_XP)} XP`;

type LitTexts = {
  tabsLabel: string;
  tabs: Record<LitTab, string>;
  progressLabel: string;
  level: string;
  energy: string;
  streak: string;
  // After the number of the streak, which is never one.
  days: string;
  restsKept: string;
  mode: string;
  modes: Record<Mode, string>;
  attributesTitle: string;
  attributes: Record<Attribute, string>;
  // What the picture of the landing shows in its field.
  example: string;
  add: string;
  tasksTitle: string;
  tasks: Record<SampleTaskId, string>;
  subtasks: Record<SampleSubtaskId, string>;
  notes: Record<SampleNoteId, string>;
  folders: Record<SampleFolderId, string>;
  score: (score: Score) => string;
  energyNow: (energy: number) => string;
  added: (task: string, attribute: string) => string;
  completed: (task: string, attribute: string) => string;
  levelUp: (level: number) => string;
  reopened: (task: string, attribute: string) => string;
  moved: (task: string, attribute: string) => string;
};

export const LIT_TEXTS: Record<Locale, LitTexts> = {
  en: {
    tabsLabel: "LIT screens",
    tabs: {
      today: "Today",
      notes: "Notes",
      achievements: "Achievements",
    },
    progressLabel: "Your progress",
    level: "Level",
    energy: "Energy",
    streak: "Streak",
    days: "days",
    restsKept: "Rest days kept",
    mode: "Mode",
    modes: { relaxed: "Relaxed", challenge: "Challenge" },
    attributesTitle: "Attributes",
    attributes: {
      strength: "Strength",
      intelligence: "Intelligence",
      vigor: "Vigor",
      focus: "Focus",
    },
    example: "Study English",
    add: "Add",
    tasksTitle: "Today's tasks",
    tasks: {
      read: "Read ten pages",
      run: "Run 3 km",
      bills: "Pay the electricity bill",
      train: "Go to the gym",
    },
    subtasks: { warmUp: "Warm up", weights: "Weights", stretch: "Stretch" },
    notes: {
      // What the planned assistant reads: today-texts.ts.
      errands: "Today I need to buy fruit and study English.",
      corner: "A reading corner by the window, with the old lamp",
      cat: "A name for the cat: Pixel",
    },
    folders: { ideas: "Ideas", home: "Home" },
    score: ({ level, xp }) =>
      `Level ${String(level)}, ${String(xp)} of ${String(LEVEL_XP)} XP.`,
    energyNow: (energy) => `Energy: ${String(energy)}.`,
    added: (task, attribute) => `Task added to ${attribute}: ${task}.`,
    completed: (task, attribute) =>
      `${task}: done, +${String(TASK_XP)} XP in ${attribute}.`,
    levelUp: (level) => `You reached level ${String(level)}!`,
    reopened: (task, attribute) =>
      `${task}: open again, −${String(TASK_XP)} XP in ${attribute}.`,
    moved: (task, attribute) => `${task}: now in ${attribute}.`,
  },
  pt: {
    tabsLabel: "Telas do LIT",
    tabs: {
      today: "Hoje",
      notes: "Anotações",
      achievements: "Conquistas",
    },
    progressLabel: "Seu progresso",
    level: "Nível",
    energy: "Energia",
    streak: "Sequência",
    days: "dias",
    restsKept: "Folgas guardadas",
    mode: "Modo",
    modes: { relaxed: "Tranquilo", challenge: "Desafio" },
    attributesTitle: "Atributos",
    attributes: {
      strength: "Força",
      intelligence: "Inteligência",
      vigor: "Vigor",
      focus: "Foco",
    },
    example: "Estudar inglês",
    add: "Adicionar",
    tasksTitle: "Tarefas de hoje",
    tasks: {
      read: "Ler dez páginas",
      run: "Correr 3 km",
      bills: "Pagar a conta de luz",
      train: "Ir à academia",
    },
    subtasks: { warmUp: "Aquecer", weights: "Pesos", stretch: "Alongar" },
    notes: {
      errands: "Hoje eu preciso comprar fruta e estudar inglês.",
      corner: "Um cantinho de leitura perto da janela, com a luminária antiga",
      cat: "Nome para o gato: Pixel",
    },
    folders: { ideas: "Ideias", home: "Casa" },
    score: ({ level, xp }) =>
      `Nível ${String(level)}, ${String(xp)} de ${String(LEVEL_XP)} XP.`,
    energyNow: (energy) => `Energia: ${String(energy)}.`,
    added: (task, attribute) => `Tarefa adicionada em ${attribute}: ${task}.`,
    completed: (task, attribute) =>
      `${task}: feita, +${String(TASK_XP)} XP em ${attribute}.`,
    levelUp: (level) => `Você chegou ao nível ${String(level)}!`,
    reopened: (task, attribute) =>
      `${task}: aberta de novo, −${String(TASK_XP)} XP em ${attribute}.`,
    moved: (task, attribute) => `${task}: agora em ${attribute}.`,
  },
};
