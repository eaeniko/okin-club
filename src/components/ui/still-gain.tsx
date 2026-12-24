import { useEffect, useLayoutEffect, useRef } from "react";
import {
  REACTION_LIVES_MS,
  type ReactionKind,
} from "@/lib/effects/reaction-kinds";
import { placeReaction } from "@/lib/effects/reaction-layout";

// Without the drawing there is only a text, and it needs time to be read.
const SHORTEST_STILL_GAIN_MS = 800;

export type StillGainValue = Readonly<{
  id: number;
  target: Element;
  kind: ReactionKind;
  gain: string;
}>;

type StillGainProps = Readonly<{
  value: StillGainValue;
  onEnd: (id: number) => void;
}>;

// The gain without the drawing: it appears beside the button, does not move, and goes away.
export function StillGain({ value, onEnd }: StillGainProps) {
  const { id, target, kind, gain } = value;
  const gainRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = gainRef.current;
    if (!element) return;
    const { word: place } = placeReaction({
      button: target.getBoundingClientRect(),
      screen: { width: window.innerWidth, height: window.innerHeight },
      word: { width: element.offsetWidth, height: element.offsetHeight },
      gain: null,
    });
    element.style.left = `${String(place.x)}px`;
    element.style.top = `${String(place.y)}px`;
  }, [target]);

  useEffect(() => {
    const timer = setTimeout(
      () => {
        onEnd(id);
      },
      Math.max(SHORTEST_STILL_GAIN_MS, REACTION_LIVES_MS[kind]),
    );
    return () => {
      clearTimeout(timer);
    };
  }, [id, kind, onEnd]);

  return (
    <span
      ref={gainRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-20 rounded-full border-2 bg-background px-3 py-0.5 text-sm font-semibold whitespace-nowrap ${
        kind === "undo"
          ? "border-brand-outline text-muted-foreground"
          : "border-ring text-ring"
      }`}
    >
      {gain}
    </span>
  );
}
