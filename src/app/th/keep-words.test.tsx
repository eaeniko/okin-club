import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readTexts } from "../../../tests/read-texts";
import { KEPT_WORDS, keepWords } from "./keep-words";
import texts from "./texts.json";

const CREATORS = texts.products.creators.sentence;

function render(text: string) {
  const place = document.createElement("p");
  place.innerHTML = renderToStaticMarkup(<p>{keepWords(text)}</p>);
  return place;
}

const readKept = (place: Element) =>
  [...place.querySelectorAll("span.whitespace-nowrap")].map(
    ({ textContent }) => textContent,
  );

describe("keepWords", () => {
  it("spec 016, AC-8: keeps each word whole, in the order of the text", () => {
    const inOrder = KEPT_WORDS.filter((word) => CREATORS.includes(word)).sort(
      (one, other) => CREATORS.indexOf(one) - CREATORS.indexOf(other),
    );
    expect(inOrder).toHaveLength(3);

    expect(readKept(render(CREATORS))).toEqual(inOrder);
  });

  it("spec 016, AC-8: adds and loses no letter, in any text", () => {
    for (const [path, text] of readTexts(texts))
      expect(render(String(text)).textContent, path).toBe(text);
  });

  it("spec 016, AC-8: leaves a text without those words as it is", () => {
    expect(render("Okin").innerHTML).toBe("<p>Okin</p>");
  });

  it("spec 016, AC-8: has no word that the page does not use", () => {
    const written = readTexts(texts).map(([, text]) => String(text));
    for (const word of KEPT_WORDS)
      expect(
        written.some((text) => text.includes(word)),
        word,
      ).toBe(true);
  });
});
