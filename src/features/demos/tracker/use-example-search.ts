import { useEffect, useState } from "react";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { typingFrames } from "./typing-frames";

const FIRST_HOLD_MS = 1600;
const INTERACTIONS = ["pointerdown", "click", "keydown"] as const;

type Search = Readonly<{ query: string; isFromExample: boolean }>;

// The examples type themselves, only in Anime, until the person does anything (AC-12).
export function useExampleSearch(words: readonly string[], firstWord: string) {
  const [mode] = useEffectsMode();
  const [isUntouched, setIsUntouched] = useState(true);
  const [search, setSearch] = useState<Search>({
    query: firstWord,
    isFromExample: true,
  });
  const isTyping = isUntouched && mode === "anime";

  function stop() {
    setIsUntouched(false);
  }

  useEffect(() => {
    if (!isUntouched) return;
    const listening = new AbortController();
    for (const interaction of INTERACTIONS)
      document.addEventListener(interaction, stop, {
        signal: listening.signal,
      });
    return () => {
      listening.abort();
    };
  }, [isUntouched]);

  useEffect(() => {
    if (!isTyping) return;
    const frames = typingFrames(words);
    let position = 0;
    let timer = setTimeout(showNext, FIRST_HOLD_MS);
    function showNext() {
      const frame = frames[position % frames.length];
      if (!frame) return;
      position += 1;
      setSearch({ query: frame.text, isFromExample: true });
      timer = setTimeout(showNext, frame.holdMs);
    }
    return () => {
      clearTimeout(timer);
    };
  }, [isTyping, words]);

  function write(query: string) {
    stop();
    setSearch({ query, isFromExample: false });
  }

  // The person writes from an empty field, not over an example.
  function enterField() {
    stop();
    setSearch((current) =>
      current.isFromExample ? { query: "", isFromExample: false } : current,
    );
  }

  return { query: search.query, isTyping, stop, write, enterField };
}
