import type { Locator } from "@playwright/test";

// The words that start on one line and end on another, inside what shows. A text that may break anywhere is never cut, so only
// this finds a word that did not fit. A word is what stands between two spaces, or, for a language that writes without them
// (Thai), what the browser takes for a word of it.
export function readBrokenWords(place: Locator, language?: string) {
  return place.evaluate((root, wordLanguage) => {
    const segmenter =
      wordLanguage === ""
        ? null
        : new Intl.Segmenter(wordLanguage, { granularity: "word" });
    const findWords = (text: string) =>
      segmenter
        ? [...segmenter.segment(text)]
            .filter(({ isWordLike }) => isWordLike)
            .map(({ index, segment }) => ({ index, word: segment }))
        : [...text.matchAll(/\S+/g)].map(({ index, 0: word }) => ({
            index,
            word,
          }));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const broken: string[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement?.checkVisibility()) continue;
      if (node.parentElement.closest(".sr-only")) continue;
      for (const { index, word } of findWords(node.nodeValue ?? "")) {
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + word.length);
        const lines = [...range.getClientRects()].map(({ top }) =>
          Math.round(top),
        );
        if (new Set(lines).size > 1) broken.push(word);
      }
    }
    return broken;
  }, language ?? "");
}
