import type { ReactNode } from "react";

// Chromium and WebKit do not have these words in the dictionary they break Thai lines with, or lose them beside another word,
// and leave a piece of them on each line.
export const KEPT_WORDS = ["ครีเอเตอร์", "กลับ", "ชีวิต", "รู้สึก"];
const KEPT_WORD = new RegExp(`(${KEPT_WORDS.join("|")})`);

// The same text, with each of those words on one line.
export function keepWords(text: string): ReactNode {
  // With a group in the pattern, split() gives the words back too, in the odd places.
  return text.split(KEPT_WORD).map((part, place) =>
    place % 2 === 1 ? (
      <span key={place} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
