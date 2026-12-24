"use client";

import {
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type ComponentProps,
} from "react";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { followMouse } from "./follow-mouse";

const TIMER = "opening-timer";
const PICK = ".opening-pick";
// With less of it on the screen, the person is already reading what comes next.
const LEAST_ON_SCREEN = 0.35;

function goToNextApp(opening: HTMLElement) {
  const picks = [...opening.querySelectorAll<HTMLInputElement>(PICK)];
  const chosen = picks.findIndex(({ checked }) => checked);
  const next = picks[(chosen + 1) % picks.length];
  if (next) next.checked = true;
}

type OpeningTurnsProps = ComponentProps<"section"> &
  Readonly<{ holdText: string }>;

// The CSS shows the app of the chosen radio and draws the line around its button (opening.css). The end of that line is
// the only clock: here it only presses the next button.
export function OpeningTurns({
  holdText,
  children,
  ...props
}: OpeningTurnsProps) {
  const openingRef = useRef<HTMLElement>(null);
  const [isHeld, setIsHeld] = useState(false);
  const [mode] = useEffectsMode();
  const isAnime = mode === "anime";

  useEffect(() => {
    if (!isAnime || !openingRef.current) return;
    return followMouse(openingRef.current);
  }, [isAnime]);

  useEffect(() => {
    const opening = openingRef.current;
    if (!opening) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        const ratio = entries.at(-1)?.intersectionRatio ?? 0;
        opening.toggleAttribute("data-away", ratio < LEAST_ON_SCREEN);
      },
      { threshold: LEAST_ON_SCREEN },
    );
    // Whoever chooses an app wants to read it: no other comes in its place. A turn makes no click, the arrow keys do.
    const hold = ({ target }: Event) => {
      if (target instanceof Element && target.matches(PICK)) setIsHeld(true);
    };
    void document.fonts.ready.then(() => {
      opening.setAttribute("data-letters-ready", "");
    });
    watcher.observe(opening);
    opening.addEventListener("click", hold);
    return () => {
      watcher.disconnect();
      opening.removeEventListener("click", hold);
    };
  }, []);

  function takeTurn({
    animationName,
    currentTarget,
  }: AnimationEvent<HTMLElement>) {
    if (animationName === TIMER) goToNextApp(currentTarget);
  }

  return (
    <section
      ref={openingRef}
      data-held={isHeld ? "" : undefined}
      onAnimationEnd={takeTurn}
      {...props}
    >
      {/* For who reads with the ears: nothing else tells that the text is about to change. The keyboard sees it too. */}
      <button
        type="button"
        aria-pressed={isHeld}
        onClick={() => {
          setIsHeld(!isHeld);
        }}
        className="anime-only sr-only focus:not-sr-only focus:absolute focus:top-3 focus:right-3 focus:z-1 focus:min-h-11 focus:rounded-full focus:bg-background focus:px-5 focus:font-semibold focus:text-foreground"
      >
        {holdText}
      </button>
      {children}
    </section>
  );
}
