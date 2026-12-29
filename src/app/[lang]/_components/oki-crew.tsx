"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { jumpOki } from "@/lib/effects/oki-jump";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { findOkis, followMouse } from "./follow-mouse";

const JUMP_GAP_MS = 80;

function jump(okis: SVGElement[]) {
  return okis.map((oki, order) => jumpOki(oki, order * JUMP_GAP_MS));
}

type OkiCrewProps = Readonly<{
  callText: string;
  intro: ReactNode;
  children: ReactNode;
}>;

// The Okis inside it answer to the visitor. Only in Anime (motion.css hides the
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
