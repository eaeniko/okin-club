import type { Locale } from "@/lib/locales";
import type { AchievementId, CourseId } from "./skills-state";

type SkillsTexts = {
  platform: string;
  shelf: string;
  courses: Record<CourseId, string>;
  achievementsTitle: string;
  achievements: Record<AchievementId, { name: string; goal: string }>;
  unlocked: string;
  start: string;
  continue: string;
  finished: string;
  lessonsDone: (done: number, total: number) => string;
  gain: string;
  courseFinished: string;
  achievementUnlocked: (name: string) => string;
};

export const SKILLS_TEXTS: Record<Locale, SkillsTexts> = {
  en: {
    platform: "Platform",
    shelf: "Your shelf",
    courses: {
      react: "React from scratch",
      english: "Everyday English",
      databases: "Databases",
      drawing: "Drawing basics",
      photography: "Photography",
      typing: "Touch typing",
    },
    achievementsTitle: "Achievements",
    achievements: {
      firstCourse: {
        name: "First on the shelf",
        goal: "Finish a course",
      },
      twoOnTheShelf: {
        name: "Two on the shelf",
        goal: "Finish two courses",
      },
      allStarted: {
        name: "Every cover open",
        goal: "Start all the courses",
      },
    },
    unlocked: "Unlocked",
    start: "Start",
    continue: "Continue",
    finished: "Finished",
    lessonsDone: (done, total) => `${String(done)} of ${String(total)} lessons`,
    gain: "+1 lesson",
    courseFinished: "Course finished!",
    achievementUnlocked: (name) => `Achievement unlocked: ${name}.`,
  },
  pt: {
    platform: "Plataforma",
    shelf: "Sua estante",
    courses: {
      react: "React do zero",
      english: "Inglês do dia a dia",
      databases: "Banco de dados",
      drawing: "Desenho básico",
      photography: "Fotografia",
      typing: "Digitação",
    },
    achievementsTitle: "Conquistas",
    achievements: {
      firstCourse: {
        name: "Primeiro na estante",
        goal: "Termine um curso",
      },
      twoOnTheShelf: {
        name: "Dois na estante",
        goal: "Termine dois cursos",
      },
      allStarted: {
        name: "Todas as capas abertas",
        goal: "Comece todos os cursos",
      },
    },
    unlocked: "Desbloqueada",
    start: "Começar",
    continue: "Continuar",
    finished: "Concluído",
    lessonsDone: (done, total) => `${String(done)} de ${String(total)} aulas`,
    gain: "+1 aula",
    courseFinished: "Curso concluído!",
    achievementUnlocked: (name) => `Conquista desbloqueada: ${name}.`,
  },
};
