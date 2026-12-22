"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { eyeOffset } from "@/lib/effects/eye-offset";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";

const JUMP_MS = 600;
const JUMP_GAP_MS = 120;
const JUMP: Keyframe[] = [
  { transform: "none", easing: "ease-in" },
  { transform: "scale(1.08, 0.88)", offset: 0.18, easing: "ease-out" },
  { transform: "translateY(-32%)", offset: 0.5, easing: "ease-in" },
  { transform: "scale(1.06, 0.92)", offset: 0.82, easing: "ease-out" },
  { transform: "none" },
];

function findOkis(crew: HTMLElement) {
  return [...crew.querySelectorAll<SVGElement>("svg[data-app]")];
}

function jump(okis: SVGElement[]) {
  return okis.map((oki, order) =>
    oki.animate(JUMP, { duration: JUMP_MS, delay: order * JUMP_GAP_MS }),
  );
}

// Gives back what stops it. Only a mouse: a finger is not anywhere between two touches.
function followMouse(okis: SVGElement[]) {
  const page = document.documentElement;
  let frame = 0;
  let mouse = { x: 0, y: 0 };

  function look() {
    frame = 0;
    // Everything is measured before anything is written, so the browser lays the page out once.
    const looks = okis.map((oki) => {
      const { x, y, width, height } = oki.getBoundingClientRect();
      return eyeOffset(mouse, { x: x + width / 2, y: y + height / 2 });
    });
    for (const [order, oki] of okis.entries())
      oki
        .querySelector(".oki-eyes")
        ?.setAttribute(
          "transform",
          `translate(${String(looks[order]?.x)} ${String(looks[order]?.y)})`,
        );
  }

  function follow({ pointerType, clientX, clientY }: PointerEvent) {
    if (pointerType !== "mouse") return;
    mouse = { x: clientX, y: clientY };
    frame ||= requestAnimationFrame(look);
  }

  function lookAhead() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const oki of okis)
      oki.querySelector(".oki-eyes")?.removeAttribute("transform");
  }

  window.addEventListener("pointermove", follow, { passive: true });
  page.addEventListener("pointerleave", lookAhead);
  return () => {
    window.removeEventListener("pointermove", follow);
    page.removeEventListener("pointerleave", lookAhead);
    lookAhead();
  };
}

type OkiCrewProps = Readonly<{ callText: string; children: ReactNode }>;

// The Okis inside it, drawn by the server, answer to the visitor. Only in Anime (motion.css hides the
// button in the other modes).
export function OkiCrew({ callText, children }: OkiCrewProps) {
  const crewRef = useRef<HTMLDivElement>(null);
  const jumpsRef = useRef<Animation[]>([]);
  const [mode] = useEffectsMode();
  const isAnime = mode === "anime";

  useEffect(() => {
    if (!isAnime || !crewRef.current) return;
    const stopFollowing = followMouse(findOkis(crewRef.current));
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
    <div ref={crewRef} className="flex flex-col items-start gap-5">
      {children}
      <button
        type="button"
        onClick={call}
        className="anime-only min-h-12 cursor-pointer rounded-full bg-secondary px-6 font-semibold transition-colors hover:bg-foreground hover:text-background"
      >
        {callText}
      </button>
    </div>
  );
}
