import { useEffect, useState } from "react";

const PAUSE_MS = 700;

// Follows a text only after it stops changing: a screen reader hears the result, not every letter.
export function useSettledText(text: string) {
  const [settledText, setSettledText] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSettledText(text);
    }, PAUSE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [text]);

  return settledText;
}
