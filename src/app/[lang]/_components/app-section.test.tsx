import { cleanup, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Product } from "@/features/products/server/products";
import englishTexts from "../dictionaries/en.json";
import { AppSection } from "./app-section";

const PLANNED_APP: Product = {
  id: "lit",
  name: "LIT",
  state: "planned",
  sentence: "A sentence.",
  audience: "everyone",
};

const NOTE = "A note.";

function renderSection(product: Product) {
  render(
    <AppSection product={product} locale="en" texts={englishTexts.apps} />,
  );
  return screen
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);
}

describe("AppSection", () => {
  it("AC-2: links only to the demo while the app is not available", () => {
    const addresses = renderSection(PLANNED_APP).map(([, href]) => href);

    expect(addresses).toEqual(["#try-lit", "#try-lit"]);
  });

  it("AC-2: shows the app's own address when it is available", () => {
    const links = renderSection({
      ...PLANNED_APP,
      state: "available",
      href: "https://lit.okin.club",
    });

    expect(links).toContainEqual(["lit.okin.club", "https://lit.okin.club"]);
  });

  it("spec 016, AC-3: says beside the button what the demo is in, only when asked", () => {
    renderSection(PLANNED_APP);
    expect(screen.queryByText(NOTE)).toBeNull();
    cleanup();

    render(
      <AppSection
        product={PLANNED_APP}
        locale="en"
        texts={englishTexts.apps}
        demoNote={NOTE}
      />,
    );

    const button = screen.getByRole("link", { name: "Try LIT" });
    expect(button.nextElementSibling).toBe(screen.getByText(NOTE));
  });

  it("spec 016, AC-3: the still picture says its language", () => {
    const { container } = render(
      <AppSection
        product={PLANNED_APP}
        locale="en"
        texts={englishTexts.apps}
      />,
    );

    expect(
      container.querySelector('a [aria-hidden="true"][lang="en"]'),
    ).not.toBeNull();
  });
});
