import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RoadmapBoard } from "./roadmap-board";

const NAMES = { doing: "Doing now", planned: "Planned", done: "Done" };

describe("RoadmapBoard", () => {
  it("spec 003, AC-8: leaves out an empty group, and links each app to its demo, but not the site", () => {
    render(
      <RoadmapBoard
        texts={{ states: NAMES, stateNotes: NAMES, tryDemo: "Try the demo" }}
        productNames={{ lit: "LIT" }}
        homePath="/pt"
        groups={[
          { state: "doing", items: [] },
          {
            state: "planned",
            items: [{ app: "lit", title: "Tasks", detail: "They give XP" }],
          },
          {
            state: "done",
            items: [{ app: "okin", title: "On the air", detail: "Both" }],
          },
        ]}
      />,
    );

    const groups = screen.getAllByRole("heading", { level: 2 });
    expect(groups.map(({ textContent }) => textContent)).toEqual([
      "Planned",
      "Done",
    ]);
    expect(screen.getByText("They give XP")).toBeDefined();
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/pt#try-lit",
    ]);
  });
});
