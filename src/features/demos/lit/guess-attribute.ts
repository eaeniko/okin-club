import { foldText } from "../fold-text";

export const ATTRIBUTES = [
  "strength",
  "intelligence",
  "vigor",
  "focus",
] as const;
export type Attribute = (typeof ATTRIBUTES)[number];

const NO_CLUE: Attribute = "focus";

// The start of the words that give each attribute away, in both languages (specs/002-landing/texts.md).
const CLUES: Record<Attribute, readonly string[]> = {
  strength: [
    ...["academ", "trein", "muscul", "peso", "flex"],
    ...["gym", "train", "lift", "weight", "push"],
  ],
  intelligence: [
    ...["estud", "ler", "leitura", "livro", "curso", "aula", "ingl", "prova"],
    ...["study", "read", "book", "course", "class", "learn", "exam"],
  ],
  vigor: [
    ...["corr", "caminh", "agua", "dorm", "comer", "fruta", "bici"],
    ...["run", "walk", "water", "sleep", "eat", "fruit", "bike"],
  ],
  focus: [
    ...["pag", "conta", "arrum", "limp", "organiz", "trabalh"],
    ...["pay", "bill", "tidy", "clean", "organi", "work"],
  ],
};

// Plain rules, no AI: the first word with a clue decides.
export function guessAttribute(text: string): Attribute {
  for (const word of foldText(text).split(" ")) {
    const guess = ATTRIBUTES.find((attribute) =>
      CLUES[attribute].some((clue) => word.startsWith(clue)),
    );
    if (guess) return guess;
  }
  return NO_CLUE;
}
