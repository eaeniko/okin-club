import type { Locale } from "@/lib/locales";
import { GOAL_LEVEL, type Achievement } from "./lit-progress";

type AchievementsTexts = {
  title: string;
  names: Record<Achievement, string>;
  // Only where the name does not say what to do.
  hints: Partial<Record<Achievement, string>>;
  earned: string;
  notYet: string;
  // Told to a screen reader, after what the action did.
  result: (name: string) => string;
};

export const ACHIEVEMENTS_TEXTS: Record<Locale, AchievementsTexts> = {
  en: {
    title: "Achievements",
    names: {
      firstRest: "First rest",
      sevenDays: "7 days in a row",
      ownTask: "Your way",
      selfKnowledge: "I know myself",
      nextLevel: `Level ${String(GOAL_LEVEL)}`,
    },
    hints: {
      sevenDays: "Finish every task of today, or use a rest day",
      ownTask: "Create a task",
      selfKnowledge: "Change an attribute",
    },
    earned: "Earned",
    notYet: "Not yet",
    result: (name) => `Achievement earned: ${name}.`,
  },
  pt: {
    title: "Conquistas",
    names: {
      firstRest: "Primeira folga",
      sevenDays: "7 dias seguidos",
      ownTask: "Do seu jeito",
      selfKnowledge: "Eu me conheço",
      nextLevel: `Nível ${String(GOAL_LEVEL)}`,
    },
    hints: {
      sevenDays: "Termine todas as tarefas de hoje ou use uma folga",
      ownTask: "Crie uma tarefa",
      selfKnowledge: "Troque um atributo",
    },
    earned: "Conquistada",
    notYet: "Ainda não",
    result: (name) => `Conquista nova: ${name}.`,
  },
};
