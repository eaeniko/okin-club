import type { Locale } from "@/lib/locales";

type CreatorsTexts = {
  level: string;
  // From the first stage to the last.
  stages: string[];
  // In the order of the board.
  videos: string[];
  nextStage: string;
};

export const CREATORS_TEXTS: Record<Locale, CreatorsTexts> = {
  en: {
    level: "Creator level",
    stages: ["Idea", "Recording", "Editing", "Published"],
    videos: [
      "My desk setup tour",
      "Five games to relax",
      "How I edit in one hour",
    ],
    nextStage: "Next stage",
  },
  pt: {
    level: "Nível de criador",
    stages: ["Ideia", "Gravação", "Edição", "Publicado"],
    videos: [
      "Tour pela minha mesa",
      "Cinco jogos para relaxar",
      "Como edito em uma hora",
    ],
    nextStage: "Próxima etapa",
  },
};
