import { describe, expect, it } from "vitest";
import roadmapFile from "../../../content/roadmap.json";
import { roadmapSchema } from "./schemas";

const VALID_ENTRY = {
  app: "okin",
  state: "doing",
  title: { en: "A new home page", pt: "Uma página inicial nova" },
  detail: { en: "With demos", pt: "Com demonstrações" },
};

// The changed entry comes second, to show that the error gives its position.
function failurePaths(change: Record<string, unknown>) {
  const result = roadmapSchema.safeParse([
    VALID_ENTRY,
    { ...VALID_ENTRY, ...change },
  ]);
  return result.error?.issues.map(({ path }) => path.join(".")) ?? [];
}

describe("roadmapSchema", () => {
  it("AC-3: the real file passes", () => {
    expect(roadmapSchema.parse(roadmapFile)).toEqual(roadmapFile);
  });

  it("AC-3: a missing translation fails with the entry's position", () => {
    expect(failurePaths({ title: { en: "Only English" } })).toEqual([
      "1.title.pt",
    ]);
  });

  it("spec 003, AC-9: a longer text missing in one language fails", () => {
    expect(failurePaths({ detail: { en: "Only English" } })).toEqual([
      "1.detail.pt",
    ]);
  });

  it("AC-3: an unknown state fails with the entry's position", () => {
    expect(failurePaths({ state: "someday" })).toEqual(["1.state"]);
  });

  it("AC-3: an unknown app fails with the entry's position", () => {
    expect(failurePaths({ app: "walk" })).toEqual(["1.app"]);
  });

  it("AC-3: a date fails with the entry's position", () => {
    expect(failurePaths({ date: "2027-01-10" })).toEqual(["1"]);
  });
});
