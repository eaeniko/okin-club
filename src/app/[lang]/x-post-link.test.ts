import { describe, expect, it } from "vitest";
import { xPostLink } from "./x-post-link";

describe("xPostLink", () => {
  it("spec 009, AC-4: opens X with the post already written, the idea and the two accounts in it", () => {
    const link = new URL(
      xPostLink("First: {idea}. @okinclub @eaeniko", "Okin Walk"),
    );

    expect(link.origin + link.pathname).toBe("https://x.com/intent/tweet");
    expect(link.searchParams.get("text")).toBe(
      "First: Okin Walk. @okinclub @eaeniko",
    );
    expect(link.searchParams.get("url")).toBe("https://okin.club");
  });

  it("spec 009, AC-4: a name with & or # stays inside the text", () => {
    const link = new URL(xPostLink("First: {idea}.", "Q&A #1"));

    expect(link.searchParams.get("text")).toBe("First: Q&A #1.");
    expect([...link.searchParams.keys()]).toEqual(["text", "url"]);
  });
});
