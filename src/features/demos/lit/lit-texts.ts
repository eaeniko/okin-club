import type { Locale } from "@/lib/locales";

type LitTexts = {
  level: string;
  attributes: Record<"strength" | "intelligence" | "vigor" | "focus", string>;
  example: string;
  add: string;
  tasks: Record<"read" | "run" | "bills" | "train", string>;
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
    example: "Study English",
    add: "Add",
    tasks: {
      read: "Read ten pages",
      run: "Run 3 km",
      bills: "Pay the electricity bill",
      train: "Go to the gym",
    },
  },
  pt: {
    level: "Nível",
    attributes: {
      strength: "Força",
      intelligence: "Inteligência",
      vigor: "Vigor",
      focus: "Foco",
    },
    example: "Estudar inglês",
    add: "Adicionar",
    tasks: {
      read: "Ler dez páginas",
      run: "Correr 3 km",
      bills: "Pagar a conta de luz",
      train: "Ir à academia",
    },
  },
};
