"use client";

import { useEffect, useRef } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import { DEMO_FALL_NAME, msUntilImpact } from "@/lib/effects/demo-fall";

function findFall(dialog: Element) {
  return dialog
    .getAnimations()
    .find(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === DEMO_FALL_NAME,
    );
}

// The word and the dust of the moment the demo hits the ground. It says nothing to a screen reader: the
// dialog already told its name. When the code of the demo arrives after the impact, nothing is drawn.
export function DemoLanding() {
  const markRef = useRef<HTMLSpanElement>(null);
  const react = useReaction();

  useEffect(() => {
    const dialog = markRef.current?.closest("dialog");
    const title = dialog?.querySelector("h2");
    const fall = dialog && findFall(dialog);
    if (!title || !fall) return;
    const wait = msUntilImpact({
      durationMs: Number(fall.effect?.getComputedTiming().duration),
      elapsedMs: Number(fall.currentTime ?? 0),
    });
    if (wait === null) return;
    const impact = setTimeout(() => {
      react(title, { kind: "land", message: "" });
    }, wait);
    return () => {
      clearTimeout(impact);
    };
  }, [react]);

  return <span ref={markRef} hidden />;
}
