import { describe, expect, it } from "vitest";
import {
  addEpisode,
  addPages,
  BOOK_PAGES,
  INITIAL_DIARY,
  isSeasonOver,
  isWatching,
  SEASONS,
  yearTotals,
} from "./diary-state";

const ARCANE = "arcane-series";

describe("addPages", () => {
  it("spec 003, AC-18: adds 25 pages and stops at the last one", () => {
    expect(addPages(INITIAL_DIARY).page).toBe(INITIAL_DIARY.page + 25);
    expect(addPages({ ...INITIAL_DIARY, page: BOOK_PAGES - 3 }).page).toBe(
      BOOK_PAGES,
    );
    expect(addPages({ ...INITIAL_DIARY, page: BOOK_PAGES }).page).toBe(
      BOOK_PAGES,
    );
  });
});

describe("addEpisode", () => {
  it("spec 003, AC-19: adds one to that series only", () => {
    const next = addEpisode(INITIAL_DIARY, "sherlock-series");
    expect(next.episodes["sherlock-series"]).toBe(1);
    expect(next.episodes[ARCANE]).toBe(INITIAL_DIARY.episodes[ARCANE]);
  });

  it("AC-19: finishes the season and adds nothing after it", () => {
    const over = addEpisode(INITIAL_DIARY, ARCANE);
    expect(isSeasonOver(over, ARCANE)).toBe(true);
    expect(addEpisode(over, ARCANE)).toEqual(over);
  });
});

describe("isWatching", () => {
  it("AC-19: is false before the first episode and after the last", () => {
    const seen = SEASONS.map(({ id }) => isWatching(INITIAL_DIARY, id));
    expect(seen).toEqual([true, true, false]);
    const over = addEpisode(INITIAL_DIARY, ARCANE);
    expect(isWatching(over, ARCANE)).toBe(false);
  });
});

describe("yearTotals", () => {
  it("spec 003, AC-19: the year grows with what was done in the demo", () => {
    const start = yearTotals(INITIAL_DIARY);
    const later = yearTotals({
      ...addEpisode(INITIAL_DIARY, ARCANE),
      page: BOOK_PAGES,
    });
    expect(later).toEqual({
      ...start,
      book: start.book + 1,
      series: start.series + 1,
    });
  });
});
