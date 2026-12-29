const LINE_ENDS = /\r\n?/g;
const BLANK_LINES = /\n(?:[^\S\n]*\n)+/g;

// An emoji made of several, or a letter with its accent, is one piece. An older
// browser has no Intl.Segmenter: there, only a whole character is safe.
function splitPieces(text: string) {
  if (!("Segmenter" in Intl)) return Array.from(text);
  const segments = new Intl.Segmenter().segment(text);
  return Array.from(segments, ({ segment }) => segment);
}

// The limit counts as the maxLength of a field does: in UTF-16 units.
function cutText(text: string, limit: number) {
  if (text.length <= limit) return text;
  let cut = "";
  for (const piece of splitPieces(text)) {
    if (cut.length + piece.length > limit) break;
    cut += piece;
  }
  return cut;
}

// As typed, with every empty line between two others.
export function keepLines(typed: string, limit: number) {
  const text = typed.replace(LINE_ENDS, "\n").trim();
  return cutText(text, limit).trimEnd();
}

// One empty line at most between two others.
export function cleanText(typed: string, limit: number) {
  const text = typed.replace(LINE_ENDS, "\n").replace(BLANK_LINES, "\n\n");
  return keepLines(text, limit);
}
