import { describe, expect, it } from "vitest";
import newsFile from "../../../content/news.json";
import { newsSchema } from "./schemas";

const VALID_ENTRY = {
  date: "2026-12-21",
  title: { en: "It is on the air.", pt: "Está no ar." },
};

// The changed entry comes second, to show that the error gives its position.
function failurePaths(change: Record<string, unknown>) {
  const result = newsSchema.safeParse([
    VALID_ENTRY,
    { ...VALID_ENTRY, ...change },
  ]);
  return result.error?.issues.map(({ path }) => path.join(".")) ?? [];
}

describe("newsSchema", () => {
  it("AC-3: the real file passes", () => {
    expect(newsSchema.parse(newsFile)).toEqual(newsFile);
  });

  it("AC-3: a missing translation fails with the entry's position", () => {
    expect(failurePaths({ title: { en: "Only English" } })).toEqual([
      "1.title.pt",
    ]);
  });

  it("AC-3: a day that does not exist fails with the entry's position", () => {
    expect(failurePaths({ date: "2026-02-30" })).toEqual(["1.date"]);
  });

  it("AC-3: a state or an app, which news does not have, fails with the entry's position", () => {
    expect(failurePaths({ state: "done" })).toEqual(["1"]);
    expect(failurePaths({ app: "skills" })).toEqual(["1"]);
  });
});
