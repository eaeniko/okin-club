"use client";

import {
  useEffect,
  useRef,
  type AnimationEvent,
  type ComponentProps,
} from "react";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { followMouse } from "./follow-mouse";

const TIMER = "opening-timer";

function goToNextApp(opening: HTMLElement) {
  const picks = [
    ...opening.querySelectorAll<HTMLInputElement>(".opening-pick"),
  ];
  const chosen = picks.findIndex(({ checked }) => checked);
  const next = picks[(chosen + 1) % picks.length];
  if (next) next.checked = true;
}

// The CSS shows the app of the chosen radio and draws the line around its button (opening.css). The end of that line is
// the only clock: here it only presses the next button.
export function OpeningTurns(props: ComponentProps<"section">) {
  const openingRef = useRef<HTMLElement>(null);
  const [mode] = useEffectsMode();
  const isAnime = mode === "anime";

  useEffect(() => {
    if (!isAnime || !openingRef.current) return;
    return followMouse(openingRef.current);
  }, [isAnime]);

  // Out of the screen it waits, and the line with it.
  useEffect(() => {
    const opening = openingRef.current;
    if (!opening) return;
    const watcher = new IntersectionObserver(([entry]) => {
      opening.toggleAttribute("data-away", !entry?.isIntersecting);
    });
    watcher.observe(opening);
    return () => {
      watcher.disconnect();
    };
  }, []);

  function takeTurn({
    animationName,
    currentTarget,
  }: AnimationEvent<HTMLElement>) {
    if (animationName === TIMER) goToNextApp(currentTarget);
  }

  return <section ref={openingRef} onAnimationEnd={takeTurn} {...props} />;
}
