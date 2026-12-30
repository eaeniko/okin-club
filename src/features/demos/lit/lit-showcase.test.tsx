import { render } from "@testing-library/react";
import { Fragment } from "react";
import { describe, expect, it, vi } from "vitest";
import LitDemo from "./lit-demo";
import { LitShowcase } from "./lit-showcase";

vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => () => undefined,
  ReactionLayer: Fragment,
}));

const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const LANGUAGES = [
  {
    locale: "en",
    count: "2 of 4 done",
    tasks: [
      "Pay the electricity bill",
      "Go to the gym",
      "Read ten pages",
      "Run 3 km",
    ],
  },
  {
    locale: "pt",
    count: "2 de 4 feitas",
    tasks: [
      "Pagar a conta de luz",
      "Ir à academia",
      "Ler dez páginas",
      "Correr 3 km",
    ],
  },
] as const;

const CONTROLS =
  "a, button, input, label, select, textarea, [tabindex], [role], h1, h2, h3, h4, h5, h6";
const SHAPES = "path, circle, rect";

const readTexts = (parts: Iterable<Element>) =>
  [...parts].map((part) => part.textContent.trim());

// What the eyes see of one task: its words, what is written under them, whether it is crossed out and every drawing.
const readTask = (row: Element | null, name: string) => {
  if (!row) throw new Error(`No row for ${name}`);
  return {
    isIn: row.textContent.includes(name),
    icons: [...row.querySelectorAll(SHAPES)].map((shape) => shape.outerHTML),
    crossed: readTexts(row.querySelectorAll(".line-through")),
    marks: readTexts(row.querySelectorAll(".inline-flex")),
  };
};

describe.each(LANGUAGES)("LitShowcase in $locale", (language) => {
  const { locale, count, tasks } = language;

  function renderBoth() {
    const demo = render(
      <LitDemo locale={locale} effectsTexts={EFFECTS_TEXTS} />,
    ).container;
    const picture = render(<LitShowcase locale={locale} />).container;
    return { demo, picture };
  }

  it("spec 015, AC-26: draws the four tasks as the demo opens with them, in the same groups", () => {
    const { demo, picture } = renderBoth();
    const rows = [...demo.querySelectorAll("[data-task]")];
    expect(rows).toHaveLength(tasks.length);

    const drawn = [...picture.querySelectorAll("[data-picture-task]")];
    expect(
      drawn.map((row, order) => readTask(row, tasks[order] ?? "")),
    ).toEqual(rows.map((row, order) => readTask(row, tasks[order] ?? "")));
    expect(
      drawn.every((row, order) => readTask(row, tasks[order] ?? "").isIn),
    ).toBe(true);
    const titles = readTexts(demo.querySelectorAll("ul h4"));
    const places = titles.map((title) => picture.textContent.indexOf(title));
    expect(places.every((place) => place > 0)).toBe(true);
    expect(places).toEqual(places.toSorted((one, other) => one - other));
  });

  it("spec 015, AC-26: draws the header of the demo and what is done of today", () => {
    const { demo, picture } = renderBoth();
    const header = demo.querySelector(".sticky");
    if (!header) throw new Error("No header");
    const top = picture.querySelector("[data-picture-header]");

    expect(top?.textContent).toBe(header.textContent);
    expect(
      [...(top?.querySelectorAll("path, circle") ?? [])].map(
        ({ outerHTML }) => outerHTML,
      ),
    ).toEqual(
      [...header.querySelectorAll("path, circle")].map(
        ({ outerHTML }) => outerHTML,
      ),
    );
    expect(picture.textContent).toContain(count);
    // The first bar of the demo: the other one is of the weekly quest.
    expect(picture.querySelector("rect")?.outerHTML).toBe(
      demo.querySelector("[role=tabpanel] rect")?.outerHTML,
    );
  });

  it("spec 015, AC-26: has no field, no control, and nothing that takes the focus", () => {
    const { container } = render(<LitShowcase locale={locale} />);

    expect(container.querySelectorAll(CONTROLS)).toHaveLength(0);
    expect(container.textContent).not.toMatch(/Search|Buscar|Create|Criar/);
  });
});
