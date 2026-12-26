export const TITLE_MAX = 80;
export const BODY_MAX = 500;
export const REPLY_MAX = 300;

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

export function cleanText(typed: string, limit: number) {
  const text = typed
    .replace(/\r\n?/g, "\n")
    .trim()
    .replace(BLANK_LINES, "\n\n");
  return cutText(text, limit).trimEnd();
}
