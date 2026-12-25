import { render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import englishTexts from "../dictionaries/en.json";
import portugueseTexts from "../dictionaries/pt.json";
import { MODE_TEXTS } from "@/features/demos/lit/mode-texts";
import { OwnPace } from "./own-pace";

const LANGUAGES = [
  {
    language: "English",
    texts: englishTexts.ownPace,
    title: "At your own pace",
    relaxed: "Relaxed",
    challenge: "Challenge",
    link: "Try the LIT demo",
    planned: "LIT, still planned,",
  },
  {
    language: "Portuguese",
    texts: portugueseTexts.ownPace,
    title: "No seu ritmo",
    relaxed: "Tranquilo",
    challenge: "Desafio",
    link: "Testar a demonstração do LIT",
    planned: "O LIT, ainda planejado,",
  },
];
// A year, a state the app does not have, or people who would be using it.
const FALSE_PROMISES =
  /\b20\d\d\b|\bavailable|dispon[ií]ve|\busers?\b|\bplayers?\b|usuári|jogador/i;

describe.each(LANGUAGES)(
  "OwnPace in $language",
  ({ texts, title, relaxed, challenge, link, planned }) => {
    it("AC-16, AC-18: has a title and two radio buttons, with Relaxed chosen", () => {
      render(<OwnPace texts={texts} />);

      const section = screen.getByRole("region", { name: title });
      const group = within(section).getByRole("group", {
        name: texts.question,
      });
      expect(within(group).getAllByRole("radio")).toHaveLength(2);
      const relaxedRadio = within(group).getByRole("radio", { name: relaxed });
      const challengeRadio = within(group).getByRole("radio", {
        name: challenge,
      });
      expect(relaxedRadio).toHaveProperty("checked", true);
      expect(challengeRadio).toHaveProperty("checked", false);
      for (const radio of [relaxedRadio, challengeRadio])
        expect(radio.getAttribute("autocomplete")).toBe("off");
    });

    it("AC-16: the two radio buttons are one group: choosing one leaves the other", () => {
      render(<OwnPace texts={texts} />);

      screen.getByRole("radio", { name: challenge }).click();

      expect(screen.getByRole("radio", { name: relaxed })).toHaveProperty(
        "checked",
        false,
      );
    });

    it("AC-16: each radio button is described by what its pace asks and by its bad day, so a screen reader hears it on choosing", () => {
      render(<OwnPace texts={texts} />);

      for (const { name, asks, badDay } of Object.values(texts.modes)) {
        const describedBy = screen
          .getByRole("radio", { name })
          .getAttribute("aria-describedby")
          ?.split(" ")
          .map((id) => document.getElementById(id)?.textContent);
        expect(describedBy).toEqual([asks, badDay]);
      }
    });

    it("AC-16: the HTML has both cards, each with what it asks and its bad day, and no style attribute", () => {
      const html = renderToStaticMarkup(<OwnPace texts={texts} />);

      for (const { asks, badDay } of Object.values(texts.modes)) {
        expect(html).toContain(asks);
        expect(html).toContain(badDay);
      }
      expect(html).not.toContain("style=");
    });

    it("AC-17: LIT is planned, with no date, no number of users and a link to its demo", () => {
      render(<OwnPace texts={texts} />);

      const section = screen.getByRole("region", { name: title });
      expect(section.textContent).toContain(planned);
      expect(section.textContent).not.toMatch(FALSE_PROMISES);
      expect(
        within(section).getByRole("link", { name: link }).getAttribute("href"),
      ).toBe("#try-lit");
    });
  },
);

it.each([
  { locale: "en", texts: englishTexts.ownPace },
  { locale: "pt", texts: portugueseTexts.ownPace },
] as const)(
  "AC-12, AC-17: in $locale the section and the LIT demo say the same of the two modes",
  ({ locale, texts }) => {
    const { title, badDayQuestion, modes } = MODE_TEXTS[locale];

    expect(title).toBe(texts.question);
    expect(badDayQuestion).toBe(texts.badDayQuestion);
    for (const mode of ["relaxed", "challenge"] as const)
      expect(texts.modes[mode]).toMatchObject(modes[mode]);
  },
);
