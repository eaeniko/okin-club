import { useEffect, useState, type RefObject } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { Reaction } from "@/lib/effects/reaction-kinds";

// Under an open panel everything is silent for a screen reader. A result that is there when the panel leaves is not new to
// it, so the result comes a moment later.
const AFTER_PANEL_MS = 100;

type RowReaction = Readonly<{
  // A selector: the element may not be there yet, or may move.
  place: string;
  reaction: Reaction;
  isStill: boolean;
}>;

// What was saved in a panel, or went to another part of the list, answers on its row, once the row is on the screen.
export function useRowReaction(placeRef: RefObject<HTMLElement | null>) {
  const react = useReaction();
  const [saved, setSaved] = useState<RowReaction | null>(null);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => {
      const row = placeRef.current?.querySelector(saved.place);
      if (!row) return;
      if (!saved.isStill) row.scrollIntoView({ block: "nearest" });
      react(row, saved.reaction);
    }, AFTER_PANEL_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [placeRef, react, saved]);

  // Still: the screen does not scroll to it.
  return (place: string, reaction: Reaction, isStill = false) => {
    setSaved({ place, reaction, isStill });
  };
}
