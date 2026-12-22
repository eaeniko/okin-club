import { describe, expect, it } from "vitest";
import { getLatestNews, latestNews } from "./news";

function entryOf(date: string) {
  return { date, title: { en: `News of ${date}`, pt: `Novidade de ${date}` } };
}

describe("latestNews", () => {
  it("AC-4: four entries give the three newest, newest first", () => {
    const entries = ["2026-12-20", "2027-02-01", "2026-11-30", "2027-01-15"];

    expect(latestNews(entries.map(entryOf), "pt")).toEqual([
      { date: "2027-02-01", title: "Novidade de 2027-02-01" },
      { date: "2027-01-15", title: "Novidade de 2027-01-15" },
      { date: "2026-12-20", title: "Novidade de 2026-12-20" },
    ]);
  });

  it("AC-4: no entry gives an empty list", () => {
    expect(latestNews([], "en")).toEqual([]);
  });
});

describe("getLatestNews", () => {
  it("AC-4: gives the entries of the real file in the language asked for", () => {
    expect(getLatestNews("en")).toContainEqual({
      date: "2026-12-21",
      title: "okin.club is on the air.",
    });
    expect(getLatestNews("pt")).toContainEqual({
      date: "2026-12-21",
      title: "O okin.club está no ar.",
    });
  });
});
