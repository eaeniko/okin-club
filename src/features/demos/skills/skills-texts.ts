import type { Locale } from "@/lib/locales";
import type { BranchId } from "./skills-plan";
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
  screensLabel: string;
  screens: Record<"shelf" | "tree", string>;
  platforms: Record<"all" | "A" | "B" | "C", string>;
  whereYouStopped: string;
  watchLesson: (lesson: number) => string;
  suggestion: string;
  whyClose: (left: number) => string;
  whyNew: string;
  doItNow: string;
  weekGoal: string;
  goalReached: string;
  treeHint: string;
  branches: Record<BranchId, string>;
  level: (level: number) => string;
  notStarted: string;
  practice: string;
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
    screensLabel: "Screens of Skills",
    screens: { shelf: "Courses", tree: "Skill tree" },
    platforms: {
      all: "All",
      A: "Platform A",
      B: "Platform B",
      C: "Platform C",
    },
    whereYouStopped: "Continue where you left off",
    watchLesson: (lesson) => `Watch lesson ${String(lesson)}`,
    suggestion: "Suggestion for today",
    whyClose: (left) =>
      left === 1
        ? "Only 1 lesson left: you finish it today."
        : `The next one to finish: ${String(left)} lessons left.`,
    whyNew: "You have not opened this one yet.",
    doItNow: "Do it now",
    weekGoal: "Goal of the week",
    goalReached: "Goal of the week reached!",
    treeHint:
      "Each lesson fills a skill. Every 10 lessons, it goes up a level.",
    branches: { code: "Code", create: "Create", communicate: "Communicate" },
    level: (level) => `Level ${String(level)}`,
    notStarted: "Not started",
    practice: "Practice",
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
    screensLabel: "Telas do Skills",
    screens: { shelf: "Cursos", tree: "Árvore de habilidades" },
    platforms: {
      all: "Todas",
      A: "Plataforma A",
      B: "Plataforma B",
      C: "Plataforma C",
    },
    whereYouStopped: "Continuar de onde parou",
    watchLesson: (lesson) => `Ver a aula ${String(lesson)}`,
    suggestion: "Sugestão de hoje",
    whyClose: (left) =>
      left === 1
        ? "Falta só 1 aula: você termina hoje."
        : `É o próximo a terminar: faltam ${String(left)} aulas.`,
    whyNew: "Esse você ainda não abriu.",
    doItNow: "Fazer agora",
    weekGoal: "Meta da semana",
    goalReached: "Meta da semana batida!",
    treeHint:
      "Cada aula preenche uma habilidade. A cada 10 aulas, ela sobe de nível.",
    branches: { code: "Programar", create: "Criar", communicate: "Comunicar" },
    level: (level) => `Nível ${String(level)}`,
    notStarted: "Não começou",
    practice: "Praticar",
  },
};
