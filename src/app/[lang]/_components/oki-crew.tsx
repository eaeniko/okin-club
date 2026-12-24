"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { findOkis, followMouse } from "./follow-mouse";

const JUMP_MS = 450;
const JUMP_GAP_MS = 80;
const JUMP: Keyframe[] = [
  { transform: "none", easing: "ease-in" },
  { transform: "scale(1.08, 0.88)", offset: 0.18, easing: "ease-out" },
  { transform: "translateY(-32%)", offset: 0.5, easing: "ease-in" },
  { transform: "scale(1.06, 0.92)", offset: 0.82, easing: "ease-out" },
  { transform: "none" },
];

function jump(okis: SVGElement[]) {
  return okis.map((oki, order) =>
    oki.animate(JUMP, { duration: JUMP_MS, delay: order * JUMP_GAP_MS }),
  );
}

type OkiCrewProps = Readonly<{
  callText: string;
  intro: ReactNode;
  children: ReactNode;
}>;

// The Okis inside it, drawn by the server, answer to the visitor. Only in Anime (motion.css hides the
// button in the other modes).
export function OkiCrew({ callText, intro, children }: OkiCrewProps) {
  const crewRef = useRef<HTMLDivElement>(null);
  const jumpsRef = useRef<Animation[]>([]);
  const [mode] = useEffectsMode();
  const isAnime = mode === "anime";

  useEffect(() => {
    if (!isAnime || !crewRef.current) return;
    const stopFollowing = followMouse(crewRef.current);
    return () => {
      stopFollowing();
      for (const animation of jumpsRef.current) animation.cancel();
    };
  }, [isAnime]);

  function call() {
    const isJumping = jumpsRef.current.some(
      ({ playState }) => playState === "running",
    );
    if (isJumping || !crewRef.current) return;
    jumpsRef.current = jump(findOkis(crewRef.current));
  }

  return (
    <div ref={crewRef}>
      <div className="page-width flex flex-col items-start gap-5">
        {intro}
        <button
          type="button"
          onClick={call}
          className="anime-only min-h-12 cursor-pointer rounded-full bg-secondary px-6 font-semibold transition-colors hover:bg-foreground hover:text-background"
        >
          {callText}
        </button>
      </div>
      {children}
    </div>
  );
}
