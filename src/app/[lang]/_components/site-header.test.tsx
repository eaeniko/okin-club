import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThaiHeader } from "../../th/_components/thai-header";
import englishTexts from "../dictionaries/en.json";
import portugueseTexts from "../dictionaries/pt.json";
import { SiteHeader } from "./site-header";

function readRoadmapLink(navigationLabel: string) {
  const navigation = screen.getByRole("navigation", { name: navigationLabel });
  const link = within(navigation).getByRole("link", { name: "Roadmap" });
  return ["href", "lang", "hreflang", "aria-current"].map((name) =>
    link.getAttribute(name),
  );
}

describe("the header of a page", () => {
  it("AC-1, AC-2: on a landing, has the roadmap in the same language and the selector", () => {
    render(
      <SiteHeader locale="pt" page="home" texts={portugueseTexts.header} />,
    );

    expect(readRoadmapLink("Site")).toEqual(["/pt/roadmap", null, null, null]);
    expect(
      screen.getByRole("button", { name: "Idioma: Português" }),
    ).toBeDefined();
  });

  it("AC-2: on a roadmap, marks it as the current page", () => {
    render(
      <SiteHeader locale="en" page="roadmap" texts={englishTexts.header} />,
    );

    expect(readRoadmapLink("Site")).toEqual(["/roadmap", null, null, "page"]);
  });

  it("AC-1, AC-2: on the Thai page, has the roadmap in English, which it says, and the selector", async () => {
    render(await ThaiHeader());

    expect(readRoadmapLink("เว็บไซต์")).toEqual(["/roadmap", "en", "en", null]);
    expect(screen.getByRole("button", { name: "ภาษา: ไทย" })).toBeDefined();
  });
});
