const LETTER_MS = 140;
const WORD_MS = 2400;

export type TypingFrame = Readonly<{ text: string; holdMs: number }>;

// What the field shows while each word is written, and for how long.
export function typingFrames(words: readonly string[]): TypingFrame[] {
  return words.flatMap((word) =>
    Array.from(word, (_, index) => ({
      text: word.slice(0, index + 1),
      holdMs: index + 1 === word.length ? WORD_MS : LETTER_MS,
    })),
  );
}
