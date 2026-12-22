import { useEffect, useState } from "react";

// Follows a text only after it stops changing for a while.
export function useSettledText(text: string, pauseMs: number) {
  const [settledText, setSettledText] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSettledText(text);
    }, pauseMs);
    return () => {
      clearTimeout(timer);
    };
  }, [text, pauseMs]);

  return settledText;
}
