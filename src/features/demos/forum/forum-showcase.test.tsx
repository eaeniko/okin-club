import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ForumShowcase } from "./forum-showcase";

const TITLES = {
  en: [
    "I drew my first pixel art of the Oki",
    "How do you plan the week without being hard on yourself?",
    "How do you go back to a course after a break?",
    "Finished a long sci-fi series. What next?",
    "Flashcards or summaries for vocabulary?",
  ],
  pt: [
    "Fiz meu primeiro pixel art do Oki",
    "Como vocês planejam a semana sem se cobrar demais?",
    "Como vocês voltam para um curso depois de uma pausa?",
    "Terminei uma série longa de ficção científica. E agora?",
    "Flashcards ou resumos para vocabulário?",
  ],
};
const SHOWN = 3;

describe.each(["en", "pt"] as const)("ForumShowcase in %s", (locale) => {
  it("AC-18: the first three posts of the order the demo opens on, and nothing to press or to fill", () => {
    const { container } = render(<ForumShowcase locale={locale} />);
    const text = container.textContent;

    const places = TITLES[locale].map((title) => text.indexOf(title));
    const shown = places.slice(0, SHOWN);
    expect(shown).not.toContain(-1);
    expect(shown).toEqual(shown.toSorted((one, other) => one - other));
    expect(places.slice(SHOWN)).toEqual([-1, -1]);
    expect(text).toContain("87");
    expect(
      container.querySelector("button, input, textarea, select, a, [tabindex]"),
    ).toBeNull();
    // The policy of the site refuses a style written in the HTML.
    expect(container.querySelector("[style]")).toBeNull();
  });
});
