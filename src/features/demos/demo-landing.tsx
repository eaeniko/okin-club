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

// By the clock, and not by currentTime: that one stands still while the browser is busy, and the word would come after the
// demo is already on the ground.
function msSinceStart({ startTime }: Animation) {
  return startTime === null ? 0 : performance.now() - Number(startTime);
}

// The word and the dust of the moment the demo hits the ground. It says nothing to a screen reader: the
// dialog already told its name. When the code of the demo arrives after the impact, nothing is drawn.
export function DemoLanding() {
  const markRef = useRef<HTMLSpanElement>(null);
  const react = useReaction();

  useEffect(() => {
    const dialog = markRef.current?.closest("dialog");
    // The name of the app, where it can be seen: with the strip of the site, the title is only for a screen reader. An app
    // may have its name in two places, one for each width.
    const marks = [...(dialog?.querySelectorAll("[data-landing-mark]") ?? [])];
    const title =
      marks.find((mark) => mark.getClientRects().length > 0) ??
      marks[0] ??
      dialog?.querySelector("h2");
    const fall = dialog && findFall(dialog);
    if (!title || !fall) return;
    const durationMs = Number(fall.effect?.getComputedTiming().duration);
    const wait = msUntilImpact({
      durationMs,
      elapsedMs: msSinceStart(fall),
    });
    if (wait === null) return;
    const impact = setTimeout(() => {
      // A busy browser may only tell now when the fall started.
      if (msSinceStart(fall) >= durationMs) return;
      react(title, { kind: "land", message: "" });
    }, wait);
    return () => {
      clearTimeout(impact);
    };
  }, [react]);

  return <span ref={markRef} hidden />;
}
