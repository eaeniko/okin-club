import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RoadmapList } from "./roadmap-list";

const TEXTS = {
  title: "Roadmap",
  states: { doing: "Doing now", planned: "Planned", done: "Done" },
};

describe("RoadmapList", () => {
  it("AC-4: leaves out a group with no items", () => {
    render(
      <RoadmapList
        texts={TEXTS}
        productNames={{ lit: "LIT" }}
        groups={[
          { state: "doing", items: [] },
          { state: "planned", items: [{ app: "lit", title: "Tasks" }] },
          { state: "done", items: [{ app: "okin", title: "On the air" }] },
        ]}
      />,
    );

    const groups = screen.getAllByRole("heading", { level: 3 });
    expect(groups.map(({ textContent }) => textContent)).toEqual([
      "Planned",
      "Done",
    ]);
    const items = screen.getAllByRole("listitem");
    expect(items.map(({ textContent }) => textContent)).toEqual([
      "LITTasks",
      "OkinOn the air",
    ]);
  });
});
