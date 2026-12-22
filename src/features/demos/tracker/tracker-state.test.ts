import { describe, expect, it } from "vitest";
import {
  CATALOG,
  INITIAL_SHELF,
  searchTitles,
  toggleSaved,
} from "./tracker-state";

function foundKinds(query: string) {
  return searchTitles(CATALOG, query).map(({ kind }) => kind);
}

describe("searchTitles", () => {
  it.each(["duna", "dune", "  DÚNA ", "Dune"])(
    "AC-10: %j gives the book and the film",
    (query) => {
      expect(foundKinds(query)).toEqual(["book", "film"]);
    },
  );

  it("AC-10: witcher gives a book, a game and a series", () => {
    expect(foundKinds("witcher")).toEqual(["book", "game", "series"]);
  });

  it("AC-10: a double space between words does not matter", () => {
    expect(searchTitles(CATALOG, "the   witcher")).toEqual(
      searchTitles(CATALOG, "witcher"),
    );
  });

  it("AC-10: it finds from the first letters of a word, not from its middle", () => {
    expect(foundKinds("wit")).toEqual(foundKinds("witcher"));
    expect(foundKinds("itcher")).toEqual([]);
  });

  it.each(["", "   ", "🎮", "no such title"])(
    "AC-10: %j finds nothing",
    (query) => {
      expect(searchTitles(CATALOG, query)).toEqual([]);
    },
  );
});

describe("toggleSaved", () => {
  it("AC-10: a saved title comes first, and saving again gives the shelf back", () => {
    const saved = toggleSaved(INITIAL_SHELF, "dune-book");

    expect(saved).toEqual(["dune-book", ...INITIAL_SHELF]);
    expect(toggleSaved(saved, "dune-book")).toEqual(INITIAL_SHELF);
  });

  it("AC-10: every title of the first shelf is in the catalog", () => {
    const known = CATALOG.map(({ id }) => id);

    expect(INITIAL_SHELF.filter((id) => !known.includes(id))).toEqual([]);
  });
});
