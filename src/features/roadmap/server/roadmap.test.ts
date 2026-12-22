import { describe, expect, it } from "vitest";
import { getRoadmap } from "./roadmap";

describe("getRoadmap", () => {
  it("AC-4: groups the items by state, in the order of the page", () => {
    const groups = getRoadmap("en");

    expect(groups.map(({ state }) => state)).toEqual([
      "doing",
      "planned",
      "done",
    ]);
    expect(groups.map(({ items }) => items.map(({ app }) => app))).toEqual([
      ["okin", "skills", "forum"],
      ["lit", "tracker", "creators"],
      ["okin"],
    ]);
  });

  it("AC-4: gives each title in the language asked for", () => {
    expect(getRoadmap("en")[2]?.items).toEqual([
      { app: "okin", title: "okin.club on the air, in English and Portuguese" },
    ]);
    expect(getRoadmap("pt")[2]?.items).toEqual([
      { app: "okin", title: "okin.club no ar, em inglês e português" },
    ]);
  });
});
