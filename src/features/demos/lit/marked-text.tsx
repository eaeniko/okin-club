import { findMatch } from "./lit-search";

type MarkedTextProps = Readonly<{ text: string; query: string }>;

// The words with what the search found in them marked.
export function MarkedText({ text, query }: MarkedTextProps) {
  const match = findMatch(text, query);
  if (match === null) return <>{text}</>;
  const [start, end] = match;
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-sm bg-product/30 text-inherit">
        {text.slice(start, end)}
      </mark>
      {text.slice(end)}
    </>
  );
}
