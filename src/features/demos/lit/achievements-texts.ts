import type { Locale } from "@/lib/locales";
import { GOAL_LEVEL, type Achievement, type Rarity } from "./lit-progress";

type AchievementsTexts = {
  title: string;
  back: string;
  names: Record<Achievement, string>;
  rarities: Record<Rarity, string>;
  // How to earn it.
  hints: Record<Achievement, string>;
  earned: string;
  notYet: string;
  // Told to a screen reader, after what the action did.
  result: (name: string) => string;
};

export const ACHIEVEMENTS_TEXTS: Record<Locale, AchievementsTexts> = {
  en: {
    title: "Achievements",
    back: "Back to your profile",
    names: {
      firstRest: "First rest",
      sevenDays: "7 days in a row",
      ownTask: "Your way",
      selfKnowledge: "I know myself",
      nextLevel: `Level ${String(GOAL_LEVEL)}`,
    },
    rarities: { common: "Common", rare: "Rare", epic: "Epic" },
    hints: {
      firstRest: "Use a rest day",
      sevenDays: "Finish every task of today, or use a rest day",
      ownTask: "Create a task",
      selfKnowledge: "Change the attribute of a task",
      nextLevel: "Finish tasks and earn XP",
    },
    earned: "Earned",
    notYet: "Not yet",
    result: (name) => `Achievement earned: ${name}.`,
  },
  pt: {
    title: "Conquistas",
    back: "Voltar ao perfil",
    names: {
      firstRest: "Primeira folga",
      sevenDays: "7 dias seguidos",
      ownTask: "Do seu jeito",
      selfKnowledge: "Eu me conheço",
      nextLevel: `Nível ${String(GOAL_LEVEL)}`,
    },
    rarities: { common: "Comum", rare: "Rara", epic: "Épica" },
    hints: {
      firstRest: "Use uma folga",
      sevenDays: "Termine todas as tarefas de hoje ou use uma folga",
      ownTask: "Crie uma tarefa",
      selfKnowledge: "Troque o atributo de uma tarefa",
      nextLevel: "Termine tarefas e ganhe XP",
    },
    earned: "Conquistada",
    notYet: "Ainda não",
    result: (name) => `Conquista nova: ${name}.`,
  },
};
