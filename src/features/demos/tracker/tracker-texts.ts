import type { Locale } from "@/lib/locales";

type TrackerTexts = {
  tryLabel: string;
  examples: string[];
  kinds: Record<"book" | "game" | "series", string>;
  save: string;
  saved: string;
  shelf: string;
};

export const TRACKER_TEXTS: Record<Locale, TrackerTexts> = {
  en: {
    tryLabel: "Try:",
    examples: ["Dune", "Witcher", "Zelda"],
    kinds: { book: "Book", game: "Game", series: "Series" },
    save: "Save",
    saved: "Saved",
    shelf: "Your shelf",
  },
  pt: {
    tryLabel: "Tente:",
    examples: ["Duna", "Witcher", "Zelda"],
    kinds: { book: "Livro", game: "Jogo", series: "Série" },
    save: "Guardar",
    saved: "Guardado",
    shelf: "Sua estante",
  },
};
