import type { Locale } from "@/lib/locales";
import {
  CREATOR_LEVEL_XP,
  PUBLISHING_XP,
  STAGES,
  type Stage,
  type VideoId,
} from "./creators-state";

type CreatorsTexts = {
  level: string;
  stages: Record<Stage, string>;
  videosTitle: string;
  videos: Record<VideoId, string>;
  nextStage: string;
  moved: (video: string, stage: string, position: number) => string;
  published: (video: string) => string;
  score: (score: Readonly<{ level: number; xp: number }>) => string;
};

export const CREATORS_TEXTS: Record<Locale, CreatorsTexts> = {
  en: {
    level: "Creator level",
    stages: {
      idea: "Idea",
      recording: "Recording",
      editing: "Editing",
      published: "Published",
    },
    videosTitle: "From idea to published",
    videos: {
      desk: "My desk setup tour",
      relax: "Five games to relax",
      oneHour: "How I edit in one hour",
    },
    nextStage: "Next stage",
    moved: (video, stage, position) =>
      `${video}: now in ${stage}, stage ${String(position)} of ${String(STAGES.length)}.`,
    published: (video) => `${video}: published, +${String(PUBLISHING_XP)} XP.`,
    score: ({ level, xp }) =>
      `Creator level ${String(level)}, ${String(xp)} of ${String(CREATOR_LEVEL_XP)} XP.`,
  },
  pt: {
    level: "Nível de criador",
    stages: {
      idea: "Ideia",
      recording: "Gravação",
      editing: "Edição",
      published: "Publicado",
    },
    videosTitle: "Da ideia à publicação",
    videos: {
      desk: "Tour pela minha mesa",
      relax: "Cinco jogos para relaxar",
      oneHour: "Como edito em uma hora",
    },
    nextStage: "Próxima etapa",
    moved: (video, stage, position) =>
      `${video}: agora em ${stage}, etapa ${String(position)} de ${String(STAGES.length)}.`,
    published: (video) => `${video}: publicado, +${String(PUBLISHING_XP)} XP.`,
    score: ({ level, xp }) =>
      `Nível de criador ${String(level)}, ${String(xp)} de ${String(CREATOR_LEVEL_XP)} XP.`,
  },
};
