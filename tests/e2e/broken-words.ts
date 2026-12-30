import type { Locator } from "@playwright/test";

// The words that start on one line and end on another, inside what shows. A text that may break anywhere is never cut, so only
// this finds a word that did not fit.
export function readBrokenWords(place: Locator) {
  return place.evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const broken: string[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement?.checkVisibility()) continue;
      if (node.parentElement.closest(".sr-only")) continue;
      for (const { index, 0: word } of (node.nodeValue ?? "").matchAll(
        /\S+/g,
      )) {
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
  });
}
