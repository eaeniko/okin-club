import type { Locale } from "@/lib/locales";

type SkillsTexts = {
  platform: string;
  // In the order of the shelf.
  courses: string[];
  achievements: { title: string; firstCourse: string; twoOnTheShelf: string };
};

export const SKILLS_TEXTS: Record<Locale, SkillsTexts> = {
  en: {
    platform: "Platform",
    courses: [
      "React from zero",
      "Everyday English",
      "Databases",
      "Drawing basics",
      "Photography",
      "Touch typing",
    ],
    achievements: {
      title: "Achievements",
      firstCourse: "First on the shelf",
      twoOnTheShelf: "Two on the shelf",
    },
  },
  pt: {
    platform: "Plataforma",
    courses: [
      "React do zero",
      "Inglês do dia a dia",
      "Banco de dados",
      "Desenho básico",
      "Fotografia",
      "Digitação",
    ],
    achievements: {
      title: "Conquistas",
      firstCourse: "Primeiro na estante",
      twoOnTheShelf: "Dois na estante",
    },
  },
};
