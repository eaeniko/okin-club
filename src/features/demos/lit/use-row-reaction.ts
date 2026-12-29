import { useEffect, useState, type RefObject } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { Reaction } from "@/lib/effects/reaction-kinds";

// Under an open panel everything is silent for a screen reader. A result that is there when the panel leaves is not new to
// it, so the result comes a moment later.
const AFTER_PANEL_MS = 100;

type RowReaction = Readonly<{ taskId: string; reaction: Reaction }>;

// What was saved in a panel answers on its row, once the panel is gone and the row is on the screen.
export function useRowReaction(placeRef: RefObject<HTMLElement | null>) {
  const react = useReaction();
  const [saved, setSaved] = useState<RowReaction | null>(null);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => {
      const row = placeRef.current?.querySelector(
        `[data-task="${saved.taskId}"]`,
      );
      if (!row) return;
      row.scrollIntoView({ block: "nearest" });
      react(row, saved.reaction);
    }, AFTER_PANEL_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [placeRef, react, saved]);

  return (taskId: string, reaction: Reaction) => {
    setSaved({ taskId, reaction });
  };
}
