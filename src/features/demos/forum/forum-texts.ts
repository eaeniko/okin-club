import type { Locale } from "@/lib/locales";

type ForumTexts = {
  topic: string;
  // In the order of the topic.
  replies: string[];
  helpful: string;
  markAsHelpful: string;
};

export const FORUM_TEXTS: Record<Locale, ForumTexts> = {
  en: {
    topic: "How do you go back to a course after a break?",
    replies: [
      "I start with the shortest lesson. The rest follows.",
      "I watch the last lesson again before a new one.",
      "Ten minutes a day, with no goal for the first week.",
    ],
    helpful: "Helpful",
    markAsHelpful: "Mark as helpful",
  },
  pt: {
    topic: "Como vocês voltam para um curso depois de uma pausa?",
    replies: [
      "Começo pela aula mais curta. O resto vem junto.",
      "Vejo a última aula de novo antes de uma nova.",
      "Dez minutos por dia, sem meta na primeira semana.",
    ],
    helpful: "Útil",
    markAsHelpful: "Marcar como útil",
  },
};
