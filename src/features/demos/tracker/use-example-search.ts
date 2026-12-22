import { useEffect, useState } from "react";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { typingFrames } from "./typing-frames";

const FIRST_HOLD_MS = 1600;
const INTERACTIONS = ["pointerdown", "click", "keydown"] as const;

// The example is the whole word the query comes from; null when the person chose or wrote it.
type Search = Readonly<{ query: string; example: string | null }>;

function listenForInteraction(onInteract: () => void) {
  const listening = new AbortController();
  for (const interaction of INTERACTIONS)
    document.addEventListener(interaction, onInteract, {
      signal: listening.signal,
    });
  return () => {
    listening.abort();
  };
}

// The examples type themselves once, only in Anime, until the person does anything (AC-12).
export function useExampleSearch(words: readonly string[], firstWord: string) {
  const [mode] = useEffectsMode();
  const [isUntouched, setIsUntouched] = useState(true);
  const [hasTypedAll, setHasTypedAll] = useState(false);
  const [search, setSearch] = useState<Search>({
    query: firstWord,
    example: firstWord,
  });
  const isTyping = isUntouched && !hasTypedAll && mode === "anime";

  function stop() {
    setIsUntouched(false);
  }

  useEffect(() => {
    if (!isUntouched) return;
    return listenForInteraction(stop);
  }, [isUntouched]);

  useEffect(() => {
    if (!isTyping) return;
    const frames = typingFrames(words);
    let position = 0;
    let timer = setTimeout(showNext, FIRST_HOLD_MS);
    function showNext() {
      const frame = frames[position];
      if (!frame) {
        setHasTypedAll(true);
        return;
      }
      position += 1;
      setSearch({ query: frame.text, example: frame.word });
      timer = setTimeout(showNext, frame.holdMs);
    }
    return () => {
      clearTimeout(timer);
    };
  }, [isTyping, words]);

  function write(query: string) {
    stop();
    setSearch({ query, example: null });
  }

  // The results stay for whoever walks through them with the keyboard.
  function completeExample() {
    stop();
    setSearch(({ query, example }) => ({ query: example ?? query, example }));
  }

  function keepExample() {
    setSearch(({ query }) => ({ query, example: null }));
  }

  return {
    query: search.query,
    isExample: search.example !== null,
    isUntouched,
    isTyping,
    stop,
    write,
    completeExample,
    keepExample,
  };
}
