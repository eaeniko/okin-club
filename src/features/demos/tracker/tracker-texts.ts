import type { Locale } from "@/lib/locales";
import type { TitleKind } from "./tracker-state";

type TrackerTexts = {
  fieldLabel: string;
  // Beside the field while the examples type themselves.
  example: string;
  tryLabel: string;
  examples: readonly [string, string, string];
  kinds: Record<TitleKind, string>;
  found: (count: number, query: string) => string;
  hint: string;
  save: string;
  saved: string;
  // After "Saved", for a screen reader: what the button does now.
  takeOff: (title: string) => string;
  notFound: (query: string) => string;
  suggest: string;
  suggested: string;
  suggestedGain: string;
  thanks: string;
  shelf: string;
  putOnShelf: (title: string, count: number) => string;
  leftShelf: (title: string, count: number) => string;
};

function countInEnglish(count: number) {
  return count === 1 ? "1 title" : `${String(count)} titles`;
}

function countInPortuguese(count: number) {
  return count === 1 ? "1 título" : `${String(count)} títulos`;
}

export const TRACKER_TEXTS: Record<Locale, TrackerTexts> = {
  en: {
    fieldLabel: "Search books, films, games and series",
    example: "example",
    tryLabel: "Try:",
    examples: ["Dune", "Witcher", "Zelda"],
    kinds: { book: "Book", film: "Film", game: "Game", series: "Series" },
    found: (count, query) => `${countInEnglish(count)} found for “${query}”`,
    hint: "Write one word: the book, the film and the game show up together.",
    save: "Save",
    saved: "Saved",
    takeOff: (title) => `${title}: take it off the shelf`,
    notFound: (query) => `Nothing here called “${query}”.`,
    suggest: "Suggest title",
    suggested: "Suggested",
    suggestedGain: "Thank you!",
    thanks:
      "Thank you! In the app, your suggestion would help everyone find it. This is a demo, so nothing was sent.",
    shelf: "Your shelf",
    putOnShelf: (title, count) =>
      `${title} is on your shelf. ${countInEnglish(count)} in all.`,
    leftShelf: (title, count) =>
      `${title} left your shelf. ${countInEnglish(count)} in all.`,
  },
  pt: {
    fieldLabel: "Busque livros, filmes, jogos e séries",
    example: "exemplo",
    tryLabel: "Tente:",
    examples: ["Duna", "Witcher", "Zelda"],
    kinds: { book: "Livro", film: "Filme", game: "Jogo", series: "Série" },
    found: (count, query) =>
      `${countInPortuguese(count)} ${count === 1 ? "encontrado" : "encontrados"} para “${query}”`,
    hint: "Escreva uma palavra: o livro, o filme e o jogo aparecem juntos.",
    save: "Guardar",
    saved: "Guardado",
    takeOff: (title) => `${title}: tirar da estante`,
    notFound: (query) => `Nada por aqui com o nome “${query}”.`,
    suggest: "Sugerir título",
    suggested: "Sugerido",
    suggestedGain: "Valeu!",
    thanks:
      "Valeu! No app, sua sugestão ajudaria todo mundo a achar esse título. Aqui é uma demonstração: nada foi enviado.",
    shelf: "Sua estante",
    putOnShelf: (title, count) =>
      `${title} está na sua estante. ${countInPortuguese(count)} ao todo.`,
    leftShelf: (title, count) =>
      `${title} saiu da sua estante. ${countInPortuguese(count)} ao todo.`,
  },
};
