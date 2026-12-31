import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/locales";
import { LanguageLinks } from "./language-links";

function readLinks(current: Locale | null) {
  render(<LanguageLinks current={current} page="home" className="" />);
  return screen
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);
}

describe("LanguageLinks", () => {
  it("spec 016, AC-4: from a page in no language of the site, leads to all of them", () => {
    expect(readLinks(null)).toEqual([
      ["English", "/"],
      ["Português", "/pt"],
    ]);
  });

  it("leads only to the other language from a page in one of them", () => {
    expect(readLinks("en")).toEqual([["Português", "/pt"]]);
  });
});
