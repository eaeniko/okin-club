import type { Locale } from "@/lib/locales";
import { foldText } from "../fold-text";

export type TitleKind = "book" | "film" | "game" | "series";
export type Title = Readonly<{
  id: string;
  kind: TitleKind;
  names: Readonly<Record<Locale, string>>;
}>;

function sameName(name: string) {
  return { en: name, pt: name };
}

// Real works, by their names only: no official cover, no logo.
export const CATALOG: readonly Title[] = [
  { id: "dune-book", kind: "book", names: { en: "Dune", pt: "Duna" } },
  { id: "dune-film", kind: "film", names: { en: "Dune", pt: "Duna" } },
  {
    id: "witcher-book",
    kind: "book",
    names: {
      en: "The Witcher: The Last Wish",
      pt: "The Witcher: O Último Desejo",
    },
  },
  { id: "witcher-game", kind: "game", names: sameName("The Witcher 3") },
  { id: "witcher-series", kind: "series", names: sameName("The Witcher") },
  {
    id: "zelda-game",
    kind: "game",
    names: sameName("The Legend of Zelda: Tears of the Kingdom"),
  },
  {
    id: "zelda-book",
    kind: "book",
    names: sameName("The Legend of Zelda: Hyrule Historia"),
  },
  {
    id: "hobbit-book",
    kind: "book",
    names: { en: "The Hobbit", pt: "O Hobbit" },
  },
  {
    id: "prince-book",
    kind: "book",
    names: { en: "The Little Prince", pt: "O Pequeno Príncipe" },
  },
  {
    id: "prince-film",
    kind: "film",
    names: { en: "The Little Prince", pt: "O Pequeno Príncipe" },
  },
  {
    id: "chihiro-film",
    kind: "film",
    names: { en: "Spirited Away", pt: "A Viagem de Chihiro" },
  },
  { id: "stardew-game", kind: "game", names: sameName("Stardew Valley") },
  { id: "knight-game", kind: "game", names: sameName("Hollow Knight") },
  { id: "arcane-series", kind: "series", names: sameName("Arcane") },
  { id: "sherlock-series", kind: "series", names: sameName("Sherlock") },
];

export function findTitle(titleId: string): Title {
  const title = CATALOG.find(({ id }) => id === titleId);
  if (!title) throw new Error(`No title called ${titleId}`);
  return title;
}

// The ids of the saved titles, the newest first.
export type Shelf = readonly string[];

export const INITIAL_SHELF: Shelf = [
  "witcher-book",
  "chihiro-film",
  "stardew-game",
  "hobbit-book",
  "arcane-series",
];

// From the start of any word, in any language of the site, whatever the language of the page.
export function searchTitles(catalog: readonly Title[], query: string) {
  const wanted = foldText(query);
  if (wanted === "") return [];
  return catalog.filter(({ names }) =>
    Object.values(names).some((name) =>
      ` ${foldText(name)}`.includes(` ${wanted}`),
    ),
  );
}

export function toggleSaved(shelf: Shelf, titleId: string): Shelf {
  return shelf.includes(titleId)
    ? shelf.filter((id) => id !== titleId)
    : [titleId, ...shelf];
}
